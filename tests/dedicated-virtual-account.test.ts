import Paymish, { PaymishError } from "../src/index.js";

describe("DedicatedVirtualAccount Module - createAccount()", () => {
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

  test("should successfully create a dedicated virtual account (200 OK / 201 Created)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Dedicated virtual account created successfully",
      data: {
        accountNumber: "1234567890",
        accountName: "John Doe - Paymish",
        bankName: "Test Bank",
      },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const payload = {
      customerId: "tx_cust_123",
      preferredBank: "test-bank",
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.dedicatedVirtualAccount.createAccount(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts",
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

  test("should throw early validation error if payload is missing or not an object", async () => {
    await expect(
      paymish.dedicatedVirtualAccount.createAccount(
        null as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["createAccount"]>[0]
      )
    ).rejects.toThrow(
      "Invalid payload: A valid payload object is required to create a dedicated virtual account."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when server responds with 400 Bad Request", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Validation failed for account creation.",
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
      await paymish.dedicatedVirtualAccount.createAccount({ customerId: "" });
      throw new Error("Expected createAccount to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Validation failed for account creation.",
      });
    }
  });
});

describe("DedicatedVirtualAccount Module - listAccounts()", () => {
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

  test("should successfully retrieve accounts with default page and limit (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Accounts retrieved successfully",
      data: { accounts: [] },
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
    const result = await paymish.dedicatedVirtualAccount.listAccounts(
      {},
      {
        headers: authHeaders,
      }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts?page=1&limit=10",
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

  test("should allow developer parameters to override default pagination", async () => {
    const mockResponseBody = { status: "success", data: { accounts: [{ accountNumber: "123" }] } };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.dedicatedVirtualAccount.listAccounts({ page: 2, limit: 25 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts?page=2&limit=25",
      expect.objectContaining({ method: "GET" })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw PaymishError when server responds with 400 Bad Request", async () => {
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
      await paymish.dedicatedVirtualAccount.listAccounts({ page: -1 });
      throw new Error("Expected listAccounts to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Invalid query parameters.",
      });
    }
  });
});

describe("DedicatedVirtualAccount Module - getAccountByCustomerId()", () => {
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

  test("should successfully retrieve account details by direct customer ID (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Virtual account retrieved successfully",
      data: { accountNumber: "1234567890", customerId: "tx_cust_123" },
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
    const result = await paymish.dedicatedVirtualAccount.getAccountByCustomerId("tx_cust_123", {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/tx_cust_123",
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

  test("should support passing an object payload containing customerId", async () => {
    const mockResponseBody = { status: "success", data: { accountNumber: "9876543210" } };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const result = await paymish.dedicatedVirtualAccount.getAccountByCustomerId({
      customerId: "tx_cust_456",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/tx_cust_456",
      expect.objectContaining({ method: "GET" })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw early validation error if customerId is missing or empty", async () => {
    await expect(
      paymish.dedicatedVirtualAccount.getAccountByCustomerId(
        undefined as unknown as Parameters<
          Paymish["dedicatedVirtualAccount"]["getAccountByCustomerId"]
        >[0]
      )
    ).rejects.toThrow(
      "Invalid parameter: 'customerId' is required to retrieve a dedicated virtual account."
    );

    await expect(paymish.dedicatedVirtualAccount.getAccountByCustomerId("")).rejects.toThrow(
      "Invalid parameter: 'customerId' is required to retrieve a dedicated virtual account."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when account is not found (404 Not Found)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Virtual account not found.",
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
      await paymish.dedicatedVirtualAccount.getAccountByCustomerId("non_existent");
      throw new Error("Expected getAccountByCustomerId to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 404,
        message: "Virtual account not found.",
      });
    }
  });
});

describe("DedicatedVirtualAccount Module - updateAccountByCustomerId()", () => {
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

  test("should successfully update virtual account details by customer ID (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Virtual account updated successfully",
      data: { customerId: "tx_cust_123", status: "updated" },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const payload = { accountName: "John Updated" };
    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };

    const result = await paymish.dedicatedVirtualAccount.updateAccountByCustomerId(
      "tx_cust_123",
      payload,
      { headers: authHeaders }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/tx_cust_123",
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

  test("should support passing an object identifier containing customerId", async () => {
    const mockResponseBody = { status: "success", message: "Account updated" };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const payload = { preferredBank: "new-bank" };
    const result = await paymish.dedicatedVirtualAccount.updateAccountByCustomerId(
      { customerId: "tx_cust_456" },
      payload
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/tx_cust_456",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(payload),
      })
    );

    expect(result).toEqual(mockResponseBody);
  });

  test("should throw early validation error if customerId or payload is missing", async () => {
    await expect(
      paymish.dedicatedVirtualAccount.updateAccountByCustomerId("", { name: "Test" })
    ).rejects.toThrow(
      "Invalid parameter: 'customerId' is required to update a dedicated virtual account."
    );

    await expect(
      paymish.dedicatedVirtualAccount.updateAccountByCustomerId(
        "tx_cust_123",
        null as unknown as Parameters<
          Paymish["dedicatedVirtualAccount"]["updateAccountByCustomerId"]
        >[1]
      )
    ).rejects.toThrow(
      "Invalid payload: A valid payload object is required to update a dedicated virtual account."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when server responds with 404 Not Found", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Virtual account not found.",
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
      await paymish.dedicatedVirtualAccount.updateAccountByCustomerId("non_existent", {
        name: "Test",
      });
      throw new Error(
        "Expected updateAccountByCustomerId to throw PaymishError, but it succeeded."
      );
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 404,
        message: "Virtual account not found.",
      });
    }
  });
});

describe("DedicatedVirtualAccount Module - requeryAccount()", () => {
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

  test("should successfully requery virtual account with required and optional query parameters (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Virtual account requery successful",
      data: { accountNumber: "1234567890", status: "ACTIVE" },
    };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockResponseBody),
    });

    const queryParams = {
      account_number: "1234567890",
      provider_slug: "test-provider",
      date: "2026-10-17",
    };
    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };

    const result = await paymish.dedicatedVirtualAccount.requeryAccount(queryParams, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/requery?account_number=1234567890&provider_slug=test-provider&date=2026-10-17",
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

  test("should throw early validation error if required query parameters are missing", async () => {
    await expect(
      paymish.dedicatedVirtualAccount.requeryAccount({
        account_number: "1234567890",
      } as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["requeryAccount"]>[0])
    ).rejects.toThrow(
      "Invalid parameters: 'account_number' and 'provider_slug' are required query parameters."
    );

    await expect(
      paymish.dedicatedVirtualAccount.requeryAccount({
        provider_slug: "test-provider",
      } as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["requeryAccount"]>[0])
    ).rejects.toThrow(
      "Invalid parameters: 'account_number' and 'provider_slug' are required query parameters."
    );

    await expect(
      paymish.dedicatedVirtualAccount.requeryAccount(
        {} as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["requeryAccount"]>[0]
      )
    ).rejects.toThrow(
      "Invalid parameters: 'account_number' and 'provider_slug' are required query parameters."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when requery fails (400 Bad Request)", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Invalid account number or provider slug provided.",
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
      await paymish.dedicatedVirtualAccount.requeryAccount({
        account_number: "invalid",
        provider_slug: "invalid-provider",
      });
      throw new Error("Expected requeryAccount to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Invalid account number or provider slug provided.",
      });
    }
  });
});

describe("DedicatedVirtualAccount Module - assignAccount()", () => {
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

  test("should successfully assign a dedicated virtual account when all required fields are provided (200 OK)", async () => {
    const mockResponseBody = {
      status: "success",
      message: "Dedicated virtual account assigned successfully",
      data: {
        accountNumber: "9988776655",
        customerId: "tx_cust_123",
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

    const payload = {
      email: "jane.doe@example.com",
      first_name: "Jane",
      last_name: "Doe",
      phone: "+2348012345678",
      preferred_bank: "test-bank",
    };

    const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
    const result = await paymish.dedicatedVirtualAccount.assignAccount(payload, {
      headers: authHeaders,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.paymish.com/api/transaction-service/external/v1/dedicated-virtual-accounts/assign",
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

  test("should throw early validation error if payload is missing or not an object", async () => {
    await expect(
      paymish.dedicatedVirtualAccount.assignAccount(
        null as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["assignAccount"]>[0]
      )
    ).rejects.toThrow(
      "Invalid payload: 'email', 'first_name', 'last_name', and 'phone' are required fields."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw early validation error if any required field is missing", async () => {
    const validBase = {
      email: "jane.doe@example.com",
      first_name: "Jane",
      last_name: "Doe",
      phone: "+2348012345678",
    };

    await expect(
      paymish.dedicatedVirtualAccount.assignAccount({
        ...validBase,
        email: undefined,
      } as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["assignAccount"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'email', 'first_name', 'last_name', and 'phone' are required fields."
    );

    await expect(
      paymish.dedicatedVirtualAccount.assignAccount({
        ...validBase,
        first_name: "",
      })
    ).rejects.toThrow(
      "Invalid payload: 'email', 'first_name', 'last_name', and 'phone' are required fields."
    );

    await expect(
      paymish.dedicatedVirtualAccount.assignAccount({
        ...validBase,
        last_name: null,
      } as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["assignAccount"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'email', 'first_name', 'last_name', and 'phone' are required fields."
    );

    await expect(
      paymish.dedicatedVirtualAccount.assignAccount({
        ...validBase,
        phone: undefined,
      } as unknown as Parameters<Paymish["dedicatedVirtualAccount"]["assignAccount"]>[0])
    ).rejects.toThrow(
      "Invalid payload: 'email', 'first_name', 'last_name', and 'phone' are required fields."
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("should throw PaymishError when server returns 400 Bad Request", async () => {
    const mockErrorBody = {
      status: "error",
      message: "Unable to assign account due to invalid parameter values.",
    };

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: {
        get: (header: string) => (header === "content-type" ? "application/json" : null),
      },
      json: jest.fn().mockResolvedValueOnce(mockErrorBody),
    });

    const validPayload = {
      email: "jane.doe@example.com",
      first_name: "Jane",
      last_name: "Doe",
      phone: "+2348012345678",
    };

    try {
      await paymish.dedicatedVirtualAccount.assignAccount(validPayload);
      throw new Error("Expected assignAccount to throw PaymishError, but it succeeded.");
    } catch (error) {
      expect(error).toBeInstanceOf(PaymishError);
      expect(error).toMatchObject({
        statusCode: 400,
        message: "Unable to assign account due to invalid parameter values.",
      });
    }
  });
});
