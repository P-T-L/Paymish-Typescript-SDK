import Paymish, { PaymishError } from "../src/index.js";

describe("SplitPages Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("createSplitPage()", () => {
    test("should successfully create a new split page (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Split page created successfully",
        data: { id: 55, split_code: "SPL_8bXAewX81723109262806" },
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
        name: "fdhfdh",
        type: "percentage",
        currency: "NGN",
        integration: 12345,
        domain: "test",
        active: true,
        is_dynamic: true,
      };

      const result = await paymish.splitPages.createSplitPage(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page",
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
        paymish.splitPages.createSplitPage({
          name: "fdhfdh",
          type: "percentage",
        } as unknown as Parameters<Paymish["splitPages"]["createSplitPage"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'name', 'type', 'currency', 'integration', 'domain', and 'active' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid split configuration.",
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
        await paymish.splitPages.createSplitPage({
          name: "fdhfdh",
          type: "invalid",
          currency: "NGN",
          integration: 12345,
          domain: "test",
          active: true,
        });
        throw new Error("Expected createSplitPage to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid split configuration.",
        });
      }
    });
  });

  describe("getAllSplitPages()", () => {
    test("should successfully retrieve all split pages with required and optional query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Split pages retrieved successfully",
        data: [{ id: 55, name: "fdhfdh" }],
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
        sort: "createdAt:desc",
        searchString: "fdh",
        status: true,
        splitType: "percentage",
      };

      const result = await paymish.splitPages.getAllSplitPages(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/all?page=1&limit=10&sort=createdAt%3Adesc&searchString=fdh&status=true&splitType=percentage",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if required parameters (page, limit, sort) are missing", async () => {
      await expect(
        paymish.splitPages.getAllSplitPages({
          page: 1,
          limit: 10,
        } as unknown as Parameters<Paymish["splitPages"]["getAllSplitPages"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'page', 'limit', and 'sort' are required to retrieve split pages."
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
        await paymish.splitPages.getAllSplitPages({
          page: 1,
          limit: 10,
          sort: "createdAt:desc",
        });
        throw new Error("Expected getAllSplitPages to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid query parameters.",
        });
      }
    });
  });

  describe("getSplitPageById()", () => {
    test("should successfully retrieve a split page by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Split page retrieved successfully",
        data: { id: 55, name: "fdhfdh" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.splitPages.getSplitPageById(55);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55",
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

      await paymish.splitPages.getSplitPageById({ id: 55 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.splitPages.getSplitPageById(
          undefined as unknown as Parameters<Paymish["splitPages"]["getSplitPageById"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to retrieve a split page.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Split page not found.",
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
        await paymish.splitPages.getSplitPageById(999);
        throw new Error("Expected getSplitPageById to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Split page not found.",
        });
      }
    });
  });

  describe("updateSplitPage()", () => {
    test("should successfully update a split page by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Split page updated successfully",
        data: { id: 55, name: "hi2" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const payload = { name: "hi2" };
      const result = await paymish.splitPages.updateSplitPage(55, payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55",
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
        paymish.splitPages.updateSplitPage(
          null as unknown as Parameters<Paymish["splitPages"]["updateSplitPage"]>[0],
          { name: "hi2" }
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to update a split page.");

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
        await paymish.splitPages.updateSplitPage(55, { name: "" });
        throw new Error("Expected updateSplitPage to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid update payload.",
        });
      }
    });
  });

  describe("deleteSplitPage()", () => {
    test("should successfully delete a split page by id (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Split page deleted successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.splitPages.deleteSplitPage(55);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55",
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

      await paymish.splitPages.deleteSplitPage({ id: 55 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.splitPages.deleteSplitPage(
          undefined as unknown as Parameters<Paymish["splitPages"]["deleteSplitPage"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to delete a split page.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when deletion fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Split page not found.",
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
        await paymish.splitPages.deleteSplitPage(999);
        throw new Error("Expected deleteSplitPage to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Split page not found.",
        });
      }
    });
  });

  describe("addSubaccountToSplitPage()", () => {
    test("should successfully add a subaccount to a split page (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount added successfully",
        data: { sub_account_id: "ACCT_123", share: 30 },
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
        share: 30,
        sub_account_id: "ACCT_123",
      };

      const result = await paymish.splitPages.addSubaccountToSplitPage(55, payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55/subaccount/add",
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

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.splitPages.addSubaccountToSplitPage(
          null as unknown as Parameters<Paymish["splitPages"]["addSubaccountToSplitPage"]>[0],
          {
            share: 30,
            sub_account_id: "ACCT_123",
          }
        )
      ).rejects.toThrow("Invalid parameter: 'id' is required to add a subaccount to a split page.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw early validation error if share or sub_account_id is missing", async () => {
      await expect(
        paymish.splitPages.addSubaccountToSplitPage(55, {
          share: 30,
        } as unknown as Parameters<Paymish["splitPages"]["addSubaccountToSplitPage"]>[1])
      ).rejects.toThrow("Invalid payload: 'share' and 'sub_account_id' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid subaccount details.",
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
        await paymish.splitPages.addSubaccountToSplitPage(55, {
          share: 30,
          sub_account_id: "INVALID",
        });
        throw new Error(
          "Expected addSubaccountToSplitPage to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid subaccount details.",
        });
      }
    });
  });

  describe("updateSubaccountInSplitPage()", () => {
    test("should successfully update a subaccount in a split page (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount updated successfully",
        data: { sub_account_id: "ACCT_123", share: 40 },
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
        share: 40,
        sub_account_id: "ACCT_123",
      };

      const result = await paymish.splitPages.updateSubaccountInSplitPage(55, payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55/subaccount/update",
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
        paymish.splitPages.updateSubaccountInSplitPage(
          null as unknown as Parameters<Paymish["splitPages"]["updateSubaccountInSplitPage"]>[0],
          {
            share: 40,
            sub_account_id: "ACCT_123",
          }
        )
      ).rejects.toThrow(
        "Invalid parameter: 'id' is required to update a subaccount in a split page."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw early validation error if share or sub_account_id is missing", async () => {
      await expect(
        paymish.splitPages.updateSubaccountInSplitPage(55, {
          share: 40,
        } as unknown as Parameters<Paymish["splitPages"]["updateSubaccountInSplitPage"]>[1])
      ).rejects.toThrow("Invalid payload: 'share' and 'sub_account_id' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Subaccount not found in split page.",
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
        await paymish.splitPages.updateSubaccountInSplitPage(55, {
          share: 40,
          sub_account_id: "NONEXISTENT",
        });
        throw new Error(
          "Expected updateSubaccountInSplitPage to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Subaccount not found in split page.",
        });
      }
    });
  });

  describe("deleteSubaccountFromSplitPage()", () => {
    test("should successfully delete a subaccount from a split page (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Subaccount removed successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.splitPages.deleteSubaccountFromSplitPage(55);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55/subaccount/delete",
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

      await paymish.splitPages.deleteSubaccountFromSplitPage({ id: 55 });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/split-page/55/subaccount/delete",
        expect.any(Object)
      );
    });

    test("should throw early validation error if id is missing", async () => {
      await expect(
        paymish.splitPages.deleteSubaccountFromSplitPage(
          undefined as unknown as Parameters<
            Paymish["splitPages"]["deleteSubaccountFromSplitPage"]
          >[0]
        )
      ).rejects.toThrow(
        "Invalid parameter: 'id' is required to delete a subaccount from a split page."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Split page or subaccount not found.",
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
        await paymish.splitPages.deleteSubaccountFromSplitPage(999);
        throw new Error(
          "Expected deleteSubaccountFromSplitPage to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Split page or subaccount not found.",
        });
      }
    });
  });
});
