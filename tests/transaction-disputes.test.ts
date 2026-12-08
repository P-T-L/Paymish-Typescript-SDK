import Paymish, { PaymishError } from "../src/index.js";

describe("TransactionDisputes Module", () => {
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

  describe("listDisputes()", () => {
    test("should successfully retrieve transaction disputes list (200 OK)", async () => {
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
      const result = await paymish.transactionDisputes.listDisputes({
        headers: authHeaders,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/disputes",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer sk_test_secret_key",
          }),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw PaymishError when record not found or unauthorized (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Requested record was not found.",
        errors: {
          reference: ["Check the identifier and merchant context before retrying."],
        },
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
        await paymish.transactionDisputes.listDisputes();
        throw new Error("Expected listDisputes to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Requested record was not found.",
        });
      }
    });
  });

  describe("createDispute()", () => {
    test("should successfully create a transaction dispute (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Request processed successfully",
        data: {
          reference: "PM-REF-12345",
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

      const payload = { transactionId: "tx_123", reason: "fraud" };
      const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
      const result = await paymish.transactionDisputes.createDispute(payload, {
        headers: authHeaders,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/disputes",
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
  });

  describe("getDisputeById()", () => {
    test("should successfully retrieve a transaction dispute by ID (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Record retrieved successfully",
        data: {
          id: "disp_123",
          status: "pending",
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
      const result = await paymish.transactionDisputes.getDisputeById("disp_123", {
        headers: authHeaders,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/disputes/disp_123",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer sk_test_secret_key",
          }),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if disputeId is missing", async () => {
      await expect(
        paymish.transactionDisputes.getDisputeById(
          undefined as unknown as Parameters<Paymish["transactionDisputes"]["getDisputeById"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'disputeId' is required to retrieve dispute details.");

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("updateDispute()", () => {
    test("should successfully update a transaction dispute by ID (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Dispute updated successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const payload = { status: "resolved", resolutionNote: "Refund issued" };
      const authHeaders = { Authorization: "Bearer sk_test_secret_key" };
      const result = await paymish.transactionDisputes.updateDispute("disp_123", payload, {
        headers: authHeaders,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/disputes/disp_123",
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

    test("should throw early validation error if disputeId or payload is missing", async () => {
      await expect(
        paymish.transactionDisputes.updateDispute(
          null as unknown as Parameters<Paymish["transactionDisputes"]["updateDispute"]>[0],
          { status: "resolved" }
        )
      ).rejects.toThrow("Invalid parameter: 'disputeId' is required to update a dispute.");

      await expect(
        paymish.transactionDisputes.updateDispute(
          "disp_123",
          null as unknown as Parameters<Paymish["transactionDisputes"]["updateDispute"]>[1]
        )
      ).rejects.toThrow("Invalid payload: A valid payload object is required to update a dispute.");

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
