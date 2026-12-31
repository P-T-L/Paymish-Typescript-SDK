import { HttpClient } from "../src/client.js";

describe("HttpClient Base URL Guard", () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  test("should throw an error for non-HTTP protocols (e.g. file://)", () => {
    expect(() => {
      new HttpClient({ baseUrl: "file:///etc/passwd" });
    }).toThrow('Invalid baseUrl protocol "file:". Only "http:" and "https:" are allowed.');
  });

  test("should throw an error for completely invalid URLs", () => {
    expect(() => {
      new HttpClient({ baseUrl: "not-a-valid-url" });
    }).toThrow('Invalid baseUrl provided: "not-a-valid-url". Must be a valid URL.');
  });

  test("should accept valid HTTPS and HTTP URLs and trim trailing slashes", () => {
    const client = new HttpClient({
      baseUrl: "https://sandbox-api.paymish.com/",
    });
    expect(client.baseUrl).toBe("https://sandbox-api.paymish.com");
  });

  test("should retry on 502 Bad Gateway and succeed on second attempt", async () => {
    const client = new HttpClient({ maxRetries: 2, retryDelayMs: 10 });
    const mockSuccessResponseBody = {
      status: "success",
      data: { token: "retry_success_token" },
    };

    fetchMock
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        headers: { get: () => "application/json" },
        json: jest.fn().mockResolvedValueOnce({ status: "error", message: "Bad Gateway" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: jest.fn().mockResolvedValueOnce(mockSuccessResponseBody),
      });

    const response = await client.request("GET", "/api/test");

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(response).toEqual(mockSuccessResponseBody);
  });
});

describe("HttpClient Idempotency Key Support", () => {
  let client: HttpClient;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    client = new HttpClient({
      baseUrl: "https://sandbox-api.paymish.com",
      maxRetries: 2,
      retryDelayMs: 1,
    });

    jest
      .spyOn(client as unknown as { _sleep: (ms: number) => Promise<void> }, "_sleep")
      .mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("should use explicitly provided idempotencyKey in options", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValueOnce({ status: "success", data: {} }),
    });

    await client.request(
      "POST",
      "/v1/payments",
      { amount: 5000 },
      { idempotencyKey: "custom_key_123" }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toBe("custom_key_123");
  });

  test("should accept explicit Idempotency-Key passed inside headers object", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValueOnce({ status: "success", data: {} }),
    });

    await client.request(
      "POST",
      "/v1/payments",
      { amount: 5000 },
      { headers: { "Idempotency-Key": "header_key_456" } }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toBe("header_key_456");
  });

  test("should auto-generate an idempotency key for POST requests when none provided", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValueOnce({ status: "success", data: {} }),
    });

    await client.request("POST", "/v1/payments", { amount: 5000 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toMatch(
      /^sdk_auto_[a-f0-9-]+$/i
    );
  });

  test("should auto-generate an idempotency key for PUT and PATCH requests", async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: jest.fn().mockResolvedValueOnce({ status: "success" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: jest.fn().mockResolvedValueOnce({ status: "success" }),
      });

    await client.request("PUT", "/v1/users/123", { name: "Alice" });
    await client.request("PATCH", "/v1/users/123", { status: "active" });

    const [, putConfig] = fetchMock.mock.calls[0] as [string, RequestInit];
    const [, patchConfig] = fetchMock.mock.calls[1] as [string, RequestInit];

    expect((putConfig.headers as Record<string, string>)["Idempotency-Key"]).toMatch(/^sdk_auto_/);
    expect((patchConfig.headers as Record<string, string>)["Idempotency-Key"]).toMatch(
      /^sdk_auto_/
    );
  });

  test("should NOT attach an Idempotency-Key for GET requests", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValueOnce({ status: "success", data: [] }),
    });

    await client.request("GET", "/v1/payments");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toBeUndefined();
  });

  test.each(["POST", "PUT", "PATCH", "DELETE"])(
    "should never send a %s again after a 5xx, even with an idempotency key",
    async (method) => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
        headers: { get: () => "application/json" },
        json: jest.fn().mockResolvedValue({ error: "Server error" }),
      });

      await expect(
        client.request(method, "/v1/transfers", { amount: 1000 }, { idempotencyKey: "key_1" })
      ).rejects.toMatchObject({ statusCode: 500, message: "Server error" });

      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  );

  test("should never send a POST again after an HTML 502 page", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      headers: { get: () => "text/html" },
      text: jest.fn().mockResolvedValue("<html>Bad Gateway</html>"),
    });

    await expect(client.request("POST", "/v1/transfers", { amount: 1000 })).rejects.toMatchObject({
      statusCode: 502,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("should never send a POST again after a timeout", async () => {
    const timeoutError = new Error("Request timed out");
    timeoutError.name = "TimeoutError";
    fetchMock.mockRejectedValue(timeoutError);

    await expect(client.request("POST", "/v1/refunds", { id: "tx_123" })).rejects.toMatchObject({
      statusCode: 408,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("should retry a GET after a timeout", async () => {
    const timeoutError = new Error("Request timed out");
    timeoutError.name = "TimeoutError";
    fetchMock.mockRejectedValueOnce(timeoutError).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValueOnce({ status: "success" }),
    });

    await expect(client.request("GET", "/v1/transfers")).resolves.toEqual({ status: "success" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("HttpClient secretKey", () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: jest.fn().mockResolvedValue({ status: "success" }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  test("should send the secret key as the Authorization header", async () => {
    await new HttpClient({ secretKey: "sk_test_abc" }).request("GET", "/api/test");
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>).Authorization).toBe("Bearer sk_test_abc");
  });

  test("should let a request use its own authorization header", async () => {
    await new HttpClient({ secretKey: "sk_test_abc" }).request("GET", "/api/test", null, {
      headers: { authorization: "Bearer other" },
    });
    const [, config] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((config.headers as Record<string, string>).authorization).toBe("Bearer other");
    expect((config.headers as Record<string, string>).Authorization).toBeUndefined();
  });
});
