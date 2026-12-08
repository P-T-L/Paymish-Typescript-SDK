import Paymish, { PaymishError } from "../src/index.js";

describe("Customer Module - createCustomer()", () => {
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

  test("should successfully create a new customer (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Customer created successfully.",
      data: { customerId: "cust_12345" },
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
      email: "john.doe@example.com",
      firstName: "John",
      lastName: "Doe",
      phoneNumber: "+2348012345678",
      countryId: 1,
      dialingCodeId: 2,
      businessId: 10,
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.customer.createCustomer(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/create",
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
      message: "Invalid request payload. Check `email` and try again.",
      errors: {
        email: ["`email` is required or invalid."],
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
      await paymish.customer.createCustomer({
        email: "invalid-email",
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+2348012345678",
        countryId: 1,
      });
      throw new Error("Expected createCustomer to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Invalid request payload. Check `email` and try again.",
        statusCode: 400,
      });
      const err = error as PaymishError & { errors?: { email?: string[] } };
      expect(err.errors).toHaveProperty("email");
      expect(err.errors?.email).toContain("`email` is required or invalid.");
    }
  });

  test("should throw early validation error if required fields are missing", async () => {
    await expect(
      paymish.customer.createCustomer({
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+2348012345678",
        countryId: 1,
      } as unknown as Parameters<Paymish["customer"]["createCustomer"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'email', 'firstName', 'lastName', 'phoneNumber', and 'countryId' are required fields."
    );

    await expect(
      paymish.customer.createCustomer({
        email: "john.doe@example.com",
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+2348012345678",
      } as unknown as Parameters<Paymish["customer"]["createCustomer"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'email', 'firstName', 'lastName', 'phoneNumber', and 'countryId' are required fields."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when unauthorized (401 Unauthorized)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Unauthorized access. Provided Bearer token is invalid or expired.",
      errors: null,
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
      await paymish.customer.createCustomer({
        email: "john.doe@example.com",
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "+2348012345678",
        countryId: 1,
      });
      throw new Error("Expected createCustomer to throw 401 PaymishError");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 401,
      });
      expect((error as PaymishError).message).toContain("Unauthorized");
    }
  });
});

describe("Customer Module - updateCustomer()", () => {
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

  test("should successfully update an existing customer with partial or full payload (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Customer updated successfully.",
      data: { customerReference: "CUST-REF-001" },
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
      customerReference: "CUST-REF-001",
      phoneNumber: "+2348099998888",
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.customer.updateCustomer(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/customer-update",
      expect.objectContaining({
        method: "PUT",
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

  test("should throw PaymishError when update payload fails API validation (400 Bad Request)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid request payload. Check `customerReference` and try again.",
      errors: {
        customerReference: ["Customer reference does not exist."],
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
      await paymish.customer.updateCustomer({
        customerReference: "INVALID-REF",
        firstName: "Jane",
      });
      throw new Error("Expected updateCustomer to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        message: "Invalid request payload. Check `customerReference` and try again.",
        statusCode: 400,
      });
      expect((error as PaymishError).errors).toHaveProperty("customerReference");
    }
  });

  test("should throw early validation error if customerReference is missing", async () => {
    await expect(
      paymish.customer.updateCustomer({
        firstName: "John",
        lastName: "Doe",
      } as unknown as Parameters<Paymish["customer"]["updateCustomer"]>[0])
    ).rejects.toThrow("Invalid payload: 'customerReference' is required to update a customer.");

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
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.customer.updateCustomer({
        customerReference: "CUST-REF-001",
        firstName: "John",
      });
      throw new Error("Expected updateCustomer to throw 401 PaymishError");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 401,
      });
      expect((error as PaymishError).message).toContain("Unauthorized");
    }
  });
});

describe("Customer Module - listCustomers()", () => {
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

  test("should automatically inject default page and limit when params are omitted (200 OK)", async () => {
    const mockResponseBody = { status: "success", data: [] };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.customer.listCustomers();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/list?page=1&limit=10",
      expect.objectContaining({ method: "GET" })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should allow developer parameters to override defaults (200 OK)", async () => {
    const mockResponseBody = { status: "success", data: [] };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.customer.listCustomers({ page: 3, limit: 50, search: "Alice" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/list?page=3&limit=50&search=Alice",
      expect.objectContaining({ method: "GET" })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw PaymishError when API returns a 400 Bad Request error", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid query parameters.",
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
      await paymish.customer.listCustomers();
      throw new Error("Expected listCustomers to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Invalid query parameters.",
      });
    }
  });
});

describe("Customer Module - blacklistCustomer()", () => {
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

  test("should successfully blacklist a customer (200 OK)", async () => {
    const mockResponseBody = {
      message: "Update customer status successfully.",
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
      customerReference: "CUST_49089e7a-5000-4ab1-b107-f921feec0468",
      isBlackListed: true,
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.customer.blacklistCustomer(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/black-listed",
      expect.objectContaining({
        method: "PUT",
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

  test("should successfully whitelist a customer by passing isBlackListed: false (200 OK)", async () => {
    const mockResponseBody = {
      message: "Update customer status successfully.",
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
      customerReference: "CUST_49089e7a-5000-4ab1-b107-f921feec0468",
      isBlackListed: false,
    };

    const result = await paymish.customer.blacklistCustomer(payload);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/black-listed",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(payload),
      })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw early validation error when required fields are missing or invalid", async () => {
    await expect(
      paymish.customer.blacklistCustomer({
        customerReference: "CUST_12345",
      } as unknown as Parameters<Paymish["customer"]["blacklistCustomer"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'customerReference' (string) and 'isBlackListed' (boolean) are required fields."
    );

    await expect(
      paymish.customer.blacklistCustomer({
        customerReference: "CUST_12345",
        isBlackListed: "true",
      } as unknown as Parameters<Paymish["customer"]["blacklistCustomer"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'customerReference' (string) and 'isBlackListed' (boolean) are required fields."
    );

    await expect(
      paymish.customer.blacklistCustomer({
        isBlackListed: true,
      } as unknown as Parameters<Paymish["customer"]["blacklistCustomer"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'customerReference' (string) and 'isBlackListed' (boolean) are required fields."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when server responds with 400 Bad Request", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Bad request.",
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
      await paymish.customer.blacklistCustomer({
        customerReference: "CUST_INVALID",
        isBlackListed: true,
      });
      throw new Error("Expected blacklistCustomer to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Bad request.",
      });
    }
  });
});

describe("Customer Module - getCustomerById()", () => {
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

  test("should successfully retrieve customer details by direct integer ID (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Record retrieved successfully",
      data: { customerId: 101, email: "john@example.com" },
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
    const result = await paymish.customer.getCustomerById(101, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/get-customer-by-id?customerId=101",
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

  test("should support passing an object payload containing customerId integer", async () => {
    const mockResponseBody = {
      status: "success",
      data: { customerId: 202 },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.customer.getCustomerById({ customerId: 202 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/customer-service/external/v1/get-customer-by-id?customerId=202",
      expect.objectContaining({ method: "GET" })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw early validation error if customerId is missing or empty", async () => {
    await expect(
      paymish.customer.getCustomerById(
        undefined as unknown as Parameters<Paymish["customer"]["getCustomerById"]>[0]
      )
    ).rejects.toThrow("Invalid parameter: 'customerId' must be a valid integer.");

    await expect(
      paymish.customer.getCustomerById(
        "" as unknown as Parameters<Paymish["customer"]["getCustomerById"]>[0]
      )
    ).rejects.toThrow("Invalid parameter: 'customerId' must be a valid integer.");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw early validation error if customerId is not a valid integer", async () => {
    await expect(
      paymish.customer.getCustomerById(
        "CUST-REF-ABC" as unknown as Parameters<Paymish["customer"]["getCustomerById"]>[0]
      )
    ).rejects.toThrow("Invalid parameter: 'customerId' must be a valid integer.");

    await expect(
      paymish.customer.getCustomerById(
        12.34 as unknown as Parameters<Paymish["customer"]["getCustomerById"]>[0]
      )
    ).rejects.toThrow("Invalid parameter: 'customerId' must be a valid integer.");

    await expect(
      paymish.customer.getCustomerById(
        true as unknown as Parameters<Paymish["customer"]["getCustomerById"]>[0]
      )
    ).rejects.toThrow("Invalid parameter: 'customerId' must be a valid integer.");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when customer is not found (404 Not Found)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Customer not found.",
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 404,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    try {
      await paymish.customer.getCustomerById(9999);
      throw new Error("Expected getCustomerById to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 404,
        message: "Customer not found.",
      });
    }
  });

  test("should throw PaymishError when request is unauthorized (401 Unauthorized)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Unauthorized access.",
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
      await paymish.customer.getCustomerById(101);
      throw new Error("Expected getCustomerById to throw 401 PaymishError");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 401,
      });
      expect((error as PaymishError).message).toContain("Unauthorized");
    }
  });
});
