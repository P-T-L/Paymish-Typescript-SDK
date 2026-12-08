import Paymish, { PaymishError } from "../src/index.js";

describe("Utility Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("fetchBillerGroups()", () => {
    test("should successfully fetch biller groups without query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Biller groups retrieved successfully",
        data: [{ id: 1, name: "Electricity" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.utility.fetchBillerGroups();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/biller-groups",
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
        message: "Failed to retrieve biller groups.",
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
        await paymish.utility.fetchBillerGroups();
        throw new Error("Expected fetchBillerGroups to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to retrieve biller groups.",
        });
      }
    });
  });

  describe("fetchBillersByGroupId()", () => {
    test("should successfully fetch billers by group ID (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Billers retrieved successfully",
        data: [{ id: 101, name: "Ikeja Electric" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const groupId = 5;
      const result = await paymish.utility.fetchBillersByGroupId(groupId);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/billers/group/5",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if groupId is missing or empty", async () => {
      await expect(
        paymish.utility.fetchBillersByGroupId(
          undefined as unknown as Parameters<Paymish["utility"]["fetchBillersByGroupId"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'groupId' is required to fetch billers by group ID.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Biller group not found.",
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
        await paymish.utility.fetchBillersByGroupId(9999);
        throw new Error("Expected fetchBillersByGroupId to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Biller group not found.",
        });
      }
    });
  });

  describe("fetchPackagesByBillerId()", () => {
    test("should successfully fetch packages by biller ID (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Packages retrieved successfully",
        data: [{ id: 201, name: "Prepaid 1000" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const billerId = 101;
      const result = await paymish.utility.fetchPackagesByBillerId(billerId);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/packages/biller/101",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if billerId is missing or empty", async () => {
      await expect(
        paymish.utility.fetchPackagesByBillerId(
          undefined as unknown as Parameters<Paymish["utility"]["fetchPackagesByBillerId"]>[0]
        )
      ).rejects.toThrow(
        "Invalid parameter: 'billerId' is required to fetch packages by biller ID."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Biller not found.",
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
        await paymish.utility.fetchPackagesByBillerId(9999);
        throw new Error(
          "Expected fetchPackagesByBillerId to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Biller not found.",
        });
      }
    });
  });

  describe("customerLookup()", () => {
    test("should successfully perform customer lookup (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Customer lookup successful",
        data: { customerName: "Jane Doe", customerId: "0101160313181" },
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
        customerId: "0101160313181",
        billerId: 1,
        productName: "PREPAID",
      };

      const result = await paymish.utility.customerLookup(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/transactions/customer-lookup",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: JSON.stringify(payload),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if payload is missing or invalid", async () => {
      await expect(
        paymish.utility.customerLookup(
          null as unknown as Parameters<Paymish["utility"]["customerLookup"]>[0]
        )
      ).rejects.toThrow("Invalid payload: payload object is required for customer lookup.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Customer not found.",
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
        await paymish.utility.customerLookup({
          customerId: "INVALID",
        } as unknown as Parameters<Paymish["utility"]["customerLookup"]>[0]);
        throw new Error("Expected customerLookup to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Customer not found.",
        });
      }
    });
  });

  describe("processPayment()", () => {
    test("should successfully process a utility payment (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Payment processed successfully",
        data: { paymentReference: "5352405452351", status: "successful" },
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
        paymentReference: "5352405452351",
        customerId: "0101160313181",
        packageSlug: "MTN_NIGERIA",
        channel: "WEB",
        amount: 6800.5,
        customerName: "Tester Example",
        phoneNumber: "23480812345",
        email: "tester.example@sample.com",
        accountNumber: "0012345678",
      };

      const result = await paymish.utility.processPayment(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/transactions/process-payment",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: JSON.stringify(payload),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if payload is missing or invalid", async () => {
      await expect(
        paymish.utility.processPayment(
          null as unknown as Parameters<Paymish["utility"]["processPayment"]>[0]
        )
      ).rejects.toThrow("Invalid payload: payload object is required to process payment.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Payment processing failed.",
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
        await paymish.utility.processPayment({
          amount: -100,
        } as unknown as Parameters<Paymish["utility"]["processPayment"]>[0]);
        throw new Error("Expected processPayment to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Payment processing failed.",
        });
      }
    });
  });

  describe("paymentLookup()", () => {
    test("should successfully perform payment lookup (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Payment lookup successful",
        data: { paymentReference: "5352405452351", status: "successful", amount: 6800.5 },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const params = { paymentReference: "5352405452351" };
      const result = await paymish.utility.paymentLookup(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/utility/transactions/payment-lookup?paymentReference=5352405452351",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if paymentReference is missing", async () => {
      await expect(
        paymish.utility.paymentLookup(
          {} as unknown as Parameters<Paymish["utility"]["paymentLookup"]>[0]
        )
      ).rejects.toThrow(
        "Invalid parameters: 'paymentReference' is required to perform payment lookup."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Payment transaction not found.",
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
        await paymish.utility.paymentLookup({ paymentReference: "INVALID_REF" });
        throw new Error("Expected paymentLookup to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Payment transaction not found.",
        });
      }
    });
  });
});
