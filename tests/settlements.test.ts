import Paymish, { PaymishError } from "../src/index.js";

describe("Settlements Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("listSettlements()", () => {
    test("should successfully list settlements with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Settlements retrieved successfully",
        data: [{ id: 1, status: "Paid", amount: 5000 }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const params = {
        page: 1,
        limit: 10,
        status: "Paid",
        from: "2026-01-01",
        to: "2026-10-31",
      };

      const result = await paymish.settlements.listSettlements(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/settlements?page=1&limit=10&status=Paid&from=2026-01-01&to=2026-10-31",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully list settlements without parameters", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.settlements.listSettlements();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/settlements",
        expect.any(Object)
      );
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid date format.",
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
        await paymish.settlements.listSettlements({ from: "invalid-date" });
        throw new Error("Expected listSettlements to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid date format.",
        });
      }
    });
  });

  describe("listSettlementTransactions()", () => {
    test("should successfully list transactions for a settlement with pagination params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Settlement transactions retrieved successfully",
        data: [{ id: 1, reference: "txn_123", amount: 1000 }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.settlements.listSettlementTransactions("PAY_12345", {
        page: 1,
        limit: 10,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/settlements/PAY_12345/transactions?page=1&limit=10",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing reference inside an options object", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.settlements.listSettlementTransactions({ reference: "PAY_12345" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/settlements/PAY_12345/transactions",
        expect.any(Object)
      );
    });

    test("should throw early validation error if settlement reference is missing", async () => {
      await expect(
        paymish.settlements.listSettlementTransactions(
          undefined as unknown as Parameters<
            Paymish["settlements"]["listSettlementTransactions"]
          >[0]
        )
      ).rejects.toThrow(
        "Invalid parameter: 'reference' is required to list settlement transactions."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Settlement not found.",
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
        await paymish.settlements.listSettlementTransactions("PAY_99999");
        throw new Error(
          "Expected listSettlementTransactions to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Settlement not found.",
        });
      }
    });
  });
});
