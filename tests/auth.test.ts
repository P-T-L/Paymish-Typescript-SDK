import Paymish, { PaymishError } from "../src/index.js";

interface GenerateTokenResponse {
  status: string;
  message: string;
  data?: {
    token?: string;
    expires_in?: number;
  };
}

describe("Auth Module - generateToken()", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("should successfully generate a token on valid credentials (200 OK)", async () => {
    const mockResponseBody: GenerateTokenResponse = {
      status: "success",
      message: "Authentication successful",
      data: {
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.fake_jwt_token",
        expires_in: 3600,
      },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const credentials = {
      public_key: "pk_test_12345",
      secret_key: "sk_test_67890",
    };

    const result = await paymish.auth.generateToken(credentials);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/generate-token",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
        }),
        body: JSON.stringify(credentials),
        signal: expect.any(AbortSignal),
      })
    );

    expect(result).toEqual(mockResponseBody);
    expect(result.data?.token).toBe("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.fake_jwt_token");
  });

  test("should throw PaymishError when API returns invalid credentials (400 Bad Request)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid credentials.",
      errors: {
        credentials: ["Check the secret key, partner code, and target environment."],
      },
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.auth.generateToken({
        public_key: "invalid_key",
        secret_key: "invalid_key",
      });

      throw new Error("Expected generateToken to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Invalid credentials.",
        statusCode: 400,
      });
      expect((error as PaymishError).errors).toHaveProperty("credentials");
    }
  });

  test("should throw a validation error if required keys are missing before making network request", async () => {
    await expect(
      paymish.auth.generateToken({ public_key: "pk_test_12345" } as {
        public_key: string;
        secret_key: string;
      })
    ).rejects.toThrow("Both public_key and secret_key are required to generate a token.");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError with status 408 on request timeout", async () => {
    const paymishNoRetry = new Paymish({
      baseUrl: "https://api.paymish.com",
      maxRetries: 0,
    });

    const timeoutError = new Error("Operation aborted due to timeout");
    timeoutError.name = "TimeoutError";

    fetchMock.mockRejectedValueOnce(timeoutError);

    try {
      await paymishNoRetry.auth.generateToken({
        public_key: "pk_test_12345",
        secret_key: "sk_test_67890",
      });

      throw new Error("Expected request to timeout");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 408,
      });
      expect((error as PaymishError).message).toContain("timed out");
    }
  });

  test("should handle non-JSON HTML error pages from proxies gracefully", async () => {
    const paymishNoRetry = new Paymish({
      baseUrl: "https://api.paymish.com",
      maxRetries: 0,
    });
    const htmlErrorPage = "<html><body>502 Bad Gateway</body></html>";

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
      statusText: "Bad Gateway",
      headers: {
        get: (header: string) => (header === "content-type" ? "text/html" : null),
      },
      text: jest.fn().mockResolvedValueOnce(htmlErrorPage),
    });

    try {
      await paymishNoRetry.auth.generateToken({
        public_key: "pk_test_12345",
        secret_key: "sk_test_67890",
      });

      throw new Error("Expected non-JSON request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 502,
      });
      expect((error as PaymishError).message).toContain("HTML or Non-JSON response");
    }
  });
});
