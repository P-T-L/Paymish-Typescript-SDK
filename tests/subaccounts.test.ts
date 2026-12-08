import Paymish, { PaymishError } from "../src/index.js";

describe("Subaccounts Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("createSubaccount()", () => {
    test("should successfully create a new subaccount (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount created successfully",
        data: { id: 1, business_name: "dfsdhjfgdsjfd" },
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
        business_name: "dfsdhjfgdsjfd",
        account_number: "1234567890",
        percentage_charge: 10,
        currency: "NGN",
        bank: 999004,
        account_name: "new",
      };

      const result = await paymish.subaccounts.createSubaccount(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/",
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
        paymish.subaccounts.createSubaccount({
          business_name: "dfsdhjfgdsjfd",
        } as unknown as Parameters<Paymish["subaccounts"]["createSubaccount"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'business_name', 'account_number', 'percentage_charge', 'currency', 'bank', and 'account_name' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid bank code or account details.",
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
        await paymish.subaccounts.createSubaccount({
          business_name: "dfsdhjfgdsjfd",
          account_number: "1234567890",
          percentage_charge: 10,
          currency: "NGN",
          bank: 999004,
          account_name: "new",
        });
        throw new Error("Expected createSubaccount to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid bank code or account details.",
        });
      }
    });
  });

  describe("getAllSubaccounts()", () => {
    test("should successfully retrieve all subaccounts with required and optional query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccounts retrieved successfully",
        data: [{ id: 1, business_name: "dfsdhjfgdsjfd" }],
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
        sort: "DESC",
        sortKey: "createdAt",
        searchString: "dfsd",
      };

      const result = await paymish.subaccounts.getAllSubaccounts(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/all?page=1&limit=10&sort=DESC&sortKey=createdAt&searchString=dfsd",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if required parameters (page, limit, sort, sortKey) are missing", async () => {
      await expect(
        paymish.subaccounts.getAllSubaccounts({
          page: 1,
          limit: 10,
        } as unknown as Parameters<Paymish["subaccounts"]["getAllSubaccounts"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'page', 'limit', 'sort', and 'sortKey' are required to retrieve subaccounts."
      );

      expect(fetchMock).not.toHaveBeenCalled();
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
        await paymish.subaccounts.getAllSubaccounts({
          page: 1,
          limit: 10,
          sort: "DESC",
          sortKey: "createdAt",
        });
        throw new Error("Expected getAllSubaccounts to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid query parameters.",
        });
      }
    });
  });

  describe("getSubaccountById()", () => {
    test("should successfully retrieve a subaccount by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount retrieved successfully",
        data: { id: 1, business_name: "dfsdhjfgdsjfd" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.subaccounts.getSubaccountById(1);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/1",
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

      await paymish.subaccounts.getSubaccountById({ id: 1 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/1",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.subaccounts.getSubaccountById(
          undefined as unknown as Parameters<Paymish["subaccounts"]["getSubaccountById"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to retrieve a subaccount.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Subaccount not found.",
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
        await paymish.subaccounts.getSubaccountById(999);
        throw new Error("Expected getSubaccountById to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Subaccount not found.",
        });
      }
    });
  });

  describe("updateSubaccount()", () => {
    test("should successfully update a subaccount by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount updated successfully",
        data: { id: 1, business_name: "dfsdhjfgdsjfd", percentage_charge: 2 },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const payload = { percentage_charge: 2, active: true };
      const result = await paymish.subaccounts.updateSubaccount(1, payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/1",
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
        paymish.subaccounts.updateSubaccount(
          null as unknown as Parameters<Paymish["subaccounts"]["updateSubaccount"]>[0],
          { percentage_charge: 2 }
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to update a subaccount.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid update details.",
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
        await paymish.subaccounts.updateSubaccount(1, { percentage_charge: -5 });
        throw new Error("Expected updateSubaccount to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid update details.",
        });
      }
    });
  });

  describe("deleteSubaccount()", () => {
    test("should successfully delete a subaccount by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount deleted successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.subaccounts.deleteSubaccount(1);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/1",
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

      await paymish.subaccounts.deleteSubaccount({ id: 1 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/subaccounts/1",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.subaccounts.deleteSubaccount(
          undefined as unknown as Parameters<Paymish["subaccounts"]["deleteSubaccount"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to delete a subaccount.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Subaccount not found.",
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
        await paymish.subaccounts.deleteSubaccount(999);
        throw new Error("Expected deleteSubaccount to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Subaccount not found.",
        });
      }
    });
  });
});
