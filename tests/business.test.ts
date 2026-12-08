import Paymish, { PaymishError } from "../src/index.js";

interface BusinessDetailsResponse {
  status: string;
  message: string;
  data?: {
    reference?: string;
    status?: string;
  };
}

describe("Business Module - changeMode()", () => {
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

  test("should successfully change business mode when passing object payload { isLive: false } (200 OK)", async () => {
    const mockResponseBody = { data: "value" };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.business.changeMode({ isLive: false }, { headers: authHeaders });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/change-business-mode",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer sk_test_secret_key",
          "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
        }),
        body: JSON.stringify({ isLive: false }),
        signal: expect.any(AbortSignal),
      })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should support passing a direct boolean argument (e.g. changeMode(true))", async () => {
    const mockResponseBody = { data: "value" };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.business.changeMode(true);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/change-business-mode",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ isLive: true }) })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw PaymishError when payload fails API validation (400 Bad Request)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid request payload. Check `isLive` and try again.",
      errors: { isLive: ["`isLive` is required."] },
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.business.changeMode({ isLive: false });
      throw new Error("Expected changeMode to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Invalid request payload. Check `isLive` and try again.",
        statusCode: 400,
      });
      const err = error as PaymishError & { errors?: { isLive?: string[] } };
      expect(err.errors).toHaveProperty("isLive");
      expect(err.errors?.isLive).toContain("`isLive` is required.");
    }
  });

  test("should throw early validation error if isLive is missing or not a boolean", async () => {
    await expect(
      paymish.business.changeMode({ isLive: "invalid_string" } as unknown as boolean)
    ).rejects.toThrow("Invalid payload: 'isLive' must be a boolean value (true or false).");

    await expect(paymish.business.changeMode(null as unknown as boolean)).rejects.toThrow(
      "Invalid payload: 'isLive' must be a boolean value (true or false)."
    );

    await expect(paymish.business.changeMode(undefined as unknown as boolean)).rejects.toThrow(
      "Invalid payload: 'isLive' must be a boolean value (true or false)."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when request is unauthorized (401 Unauthorized)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Unauthorized access. Provided Bearer token is invalid or expired.",
      errors: null,
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.business.changeMode({ isLive: true });
      throw new Error("Expected changeMode to throw 401 PaymishError");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 401,
      });
      expect((error as PaymishError).message).toContain("Unauthorized");
    }
  });
});

describe("Business Module - getDetails()", () => {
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

  test("should successfully retrieve business details (200 OK)", async () => {
    const mockResponseBody: BusinessDetailsResponse = {
      status: "success",
      message: "Record retrieved successfully",
      data: { reference: "PM-REF-12345", status: "success" },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.business.getDetails({ headers: authHeaders });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/get-business-detail",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer sk_test_secret_key",
        }),
        signal: expect.any(AbortSignal),
      })
    );

    const callArgs = fetchMock.mock.calls[0] as [string, RequestInit];
    const config = callArgs[1];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toBeUndefined();

    expect(result).toEqual(mockResponseBody);
    expect(result.data?.reference).toBe("PM-REF-12345");
  });

  test("should throw PaymishError when record is not found (404 Not Found)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Requested record was not found.",
      errors: { reference: ["Check the identifier and merchant context before retrying."] },
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 404,
      headers: { get: (header: string) => (header === "content-type" ? "application/json" : null) },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.business.getDetails();
      throw new Error("Expected getDetails to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Requested record was not found.",
        statusCode: 404,
      });
      const err = error as PaymishError & { errors?: { reference?: string[] } };
      expect(err.errors).toHaveProperty("reference");
      expect(err.errors?.reference).toContain(
        "Check the identifier and merchant context before retrying."
      );
    }
  });
});

describe("Business Module - createBusiness()", () => {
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

  test("should successfully create a new business (200 OK)", async () => {
    const mockResponseBody = {
      message: "Business created successfully.",
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const payload = {
      countryId: 1,
      businessName: "24",
      businessCategory: 2,
      businessDescription: "234",
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.business.createBusiness(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/add-new-business",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer sk_test_secret_key",
          "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
        }),
        body: JSON.stringify(payload),
        signal: expect.any(AbortSignal),
      })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw PaymishError when payload fails API validation (400 Bad Request)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid request payload. Check `countryId` and try again.",
      errors: {
        countryId: ["`countryId` is required."],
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
      await paymish.business.createBusiness({
        countryId: 0,
        businessName: "Test",
        businessCategory: 1,
      });
      throw new Error("Expected createBusiness to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Invalid request payload. Check `countryId` and try again.",
        statusCode: 400,
      });
      const err = error as PaymishError & { errors?: { countryId?: string[] } };
      expect(err.errors).toHaveProperty("countryId");
      expect(err.errors?.countryId).toContain("`countryId` is required.");
    }
  });

  test("should throw early validation error if required fields are missing", async () => {
    await expect(
      paymish.business.createBusiness({
        businessName: "Test",
        businessCategory: 1,
      } as unknown as {
        countryId: number;
        businessName: string;
        businessCategory: number;
      })
    ).rejects.toThrow(
      "Invalid payload: 'countryId', 'businessName', and 'businessCategory' are required."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Business Module - listBusinesses()", () => {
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

  test("should successfully retrieve list of businesses (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Record retrieved successfully",
      data: {
        reference: "PM-REF-12345",
        status: "success",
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

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.business.listBusinesses({ headers: authHeaders });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/user-service/external/v1/business-list",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer sk_test_secret_key",
        }),
        signal: expect.any(AbortSignal),
      })
    );

    const callArgs = fetchMock.mock.calls[0] as [string, RequestInit];
    const config = callArgs[1];
    expect((config.headers as Record<string, string>)["Idempotency-Key"]).toBeUndefined();

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw PaymishError when unauthorized or record not found (401 Unauthorized)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Requested record was not found.",
      errors: {
        reference: ["Check the identifier and merchant context before retrying."],
      },
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.business.listBusinesses();
      throw new Error("Expected listBusinesses to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Requested record was not found.",
        statusCode: 401,
      });
      const err = error as PaymishError & { errors?: { reference?: string[] } };
      expect(err.errors).toHaveProperty("reference");
      expect(err.errors?.reference).toContain(
        "Check the identifier and merchant context before retrying."
      );
    }
  });
});
