import Paymish, { PaymishError } from "../src/index.js";

describe("Subscription Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("getAllSubscriptions()", () => {
    test("should successfully retrieve all subscriptions without query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscriptions retrieved successfully",
        data: [],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.subscription.getAllSubscriptions();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/all",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve subscriptions with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscriptions retrieved successfully",
        data: [{ id: 1, name: "Gold Plan" }],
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
        status: "active",
        sort: "createdAt",
        order: "desc",
      };

      const result = await paymish.subscription.getAllSubscriptions(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/all?page=1&limit=10&status=active&sort=createdAt&order=desc",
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
        await paymish.subscription.getAllSubscriptions({ status: "invalid" });
        throw new Error("Expected getAllSubscriptions to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid query parameters.",
        });
      }
    });
  });

  describe("createSubscription()", () => {
    test("should successfully create a new subscription (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscription created successfully",
        data: { id: 1, subscriptionCode: "SUB_123" },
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
        planId: 10,
        planName: "Gold Plan",
        customerId: "CUST_123",
        amount: 5000,
        nextPaymentDate: "2026-12-01",
        startDate: "2026-11-01",
        subscriptionCode: "SUB_123",
        paymentCount: 1,
        interval: "monthly",
        status: "active",
      };

      const result = await paymish.subscription.createSubscription(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription",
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

    test("should throw early validation error if required fields are missing", async () => {
      await expect(
        paymish.subscription.createSubscription({
          planId: 10,
        } as unknown as Parameters<Paymish["subscription"]["createSubscription"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'planId', 'planName', 'customerId', 'amount', 'nextPaymentDate', 'startDate', 'subscriptionCode', 'paymentCount', 'interval', and 'status' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid subscription details.",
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
        await paymish.subscription.createSubscription({
          planId: 10,
          planName: "Gold Plan",
          customerId: "CUST_123",
          amount: 5000,
          nextPaymentDate: "2026-12-01",
          startDate: "2026-11-01",
          subscriptionCode: "SUB_123",
          paymentCount: 1,
          interval: "monthly",
          status: "active",
        });
        throw new Error("Expected createSubscription to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid subscription details.",
        });
      }
    });
  });

  describe("getSubscriptionById()", () => {
    test("should successfully retrieve a subscription by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscription retrieved successfully",
        data: { id: 1, subscriptionCode: "SUB_123" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.subscription.getSubscriptionById(1);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/1",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing id inside an options object", async () => {
      const mockResponseBody = { status: "success", data: {} };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.subscription.getSubscriptionById({ id: 1 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/1",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.subscription.getSubscriptionById(
          undefined as unknown as Parameters<Paymish["subscription"]["getSubscriptionById"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to retrieve a subscription.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Subscription not found.",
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
        await paymish.subscription.getSubscriptionById(999);
        throw new Error("Expected getSubscriptionById to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Subscription not found.",
        });
      }
    });
  });

  describe("updateSubscription()", () => {
    test("should successfully update a subscription by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscription updated successfully",
        data: { id: 1, status: "canceled" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const payload = { status: "canceled" };
      const result = await paymish.subscription.updateSubscription(1, payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/1",
        expect.objectContaining({
          method: "PUT",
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

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.subscription.updateSubscription(
          null as unknown as Parameters<Paymish["subscription"]["updateSubscription"]>[0],
          { status: "canceled" }
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to update a subscription.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid update payload.",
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
        await paymish.subscription.updateSubscription(1, { status: "invalid" });
        throw new Error("Expected updateSubscription to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid update payload.",
        });
      }
    });
  });

  describe("deleteSubscription()", () => {
    test("should successfully delete a subscription by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subscription deleted successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.subscription.deleteSubscription(1);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/1",
        expect.objectContaining({
          method: "DELETE",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing id inside an options object", async () => {
      const mockResponseBody = { status: "success", message: "Deleted" };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.subscription.deleteSubscription({ id: 1 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/subscription/1",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.subscription.deleteSubscription(
          undefined as unknown as Parameters<Paymish["subscription"]["deleteSubscription"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to delete a subscription.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Subscription not found.",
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
        await paymish.subscription.deleteSubscription(999);
        throw new Error("Expected deleteSubscription to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Subscription not found.",
        });
      }
    });
  });
});
