import Paymish, { PaymishError } from "../src/index.js";

describe("Transactions Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("verifyTransaction()", () => {
    test("should successfully verify a transaction by reference (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Transaction verified successfully",
        data: { reference: "TXN_waTjNBitbamwNnLuavU1xd", amount: 5000, status: "success" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const reference = "TXN_waTjNBitbamwNnLuavU1xd";
      const result = await paymish.transactions.verifyTransaction(reference);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        `https://api.paymish.com/api/transaction-service/external/v1/verify/${reference}`,
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if reference is missing or empty", async () => {
      await expect(paymish.transactions.verifyTransaction("")).rejects.toThrow(
        "Invalid parameter: 'reference' is required as a non-empty string to verify a transaction."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Transaction reference not found.",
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
        await paymish.transactions.verifyTransaction("INVALID_REF");
        throw new Error("Expected verifyTransaction to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Transaction reference not found.",
        });
      }
    });
  });

  describe("getTransactionStatistics()", () => {
    test("should successfully retrieve transaction statistics (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Transaction statistics retrieved successfully",
        data: { totalTransactions: 150, totalVolume: 1500000 },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.transactions.getTransactionStatistics();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/listStatistics",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Failed to retrieve transaction statistics.",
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
        await paymish.transactions.getTransactionStatistics();
        throw new Error(
          "Expected getTransactionStatistics to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to retrieve transaction statistics.",
        });
      }
    });
  });

  describe("exportTransactionsCsv()", () => {
    test("should successfully export transactions CSV without query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "CSV export generated successfully",
        data: { downloadUrl: "https://api.paymish.com/downloads/transactions.csv" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.transactions.exportTransactionsCsv();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/csv-list",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully export transactions CSV with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "CSV export generated successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const params = { businessId: 18, status: "success" };
      const result = await paymish.transactions.exportTransactionsCsv(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/csv-list?businessId=18&status=success",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Failed to export CSV.",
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
        await paymish.transactions.exportTransactionsCsv();
        throw new Error("Expected exportTransactionsCsv to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to export CSV.",
        });
      }
    });
  });

  describe("listPayPlusBanks()", () => {
    test("should successfully list PayPlus banks (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "PayPlus banks retrieved successfully",
        data: [{ bankCode: "058", bankName: "Guaranty Trust Bank" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.transactions.listPayPlusBanks();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/bank-list-payplus",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Failed to retrieve PayPlus banks.",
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
        await paymish.transactions.listPayPlusBanks();
        throw new Error("Expected listPayPlusBanks to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to retrieve PayPlus banks.",
        });
      }
    });
  });

  describe("fetchTransaction()", () => {
    test("should successfully fetch a transaction by ID (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Transaction fetched successfully",
        data: { id: 42, reference: "TXN_42", amount: 1000 },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const transactionId = 42;
      const result = await paymish.transactions.fetchTransaction(transactionId);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/fetch/42",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if id is missing or empty", async () => {
      await expect(
        paymish.transactions.fetchTransaction(
          undefined as unknown as Parameters<Paymish["transactions"]["fetchTransaction"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to fetch a transaction.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Transaction not found.",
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
        await paymish.transactions.fetchTransaction(9999);
        throw new Error("Expected fetchTransaction to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Transaction not found.",
        });
      }
    });
  });
});
