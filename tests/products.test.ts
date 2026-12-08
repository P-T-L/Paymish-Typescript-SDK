import Paymish, { PaymishError } from "../src/index.js";

describe("Products Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("createProduct()", () => {
    test("should successfully create a new product (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product created successfully",
        data: { id: 1, productName: "New Product" },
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
        businessId: "12345",
        productName: "New Product",
        productDescription: "This is a sample product.",
        productPrice: "100.00",
        quantityType: "unit",
        quantityStock: 50,
        isPhysical: true,
      };

      const result = await paymish.products.createProduct(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/create-product",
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

    test("should throw early validation error if any required field is missing", async () => {
      await expect(
        paymish.products.createProduct({
          businessId: "12345",
          productName: "New Product",
        } as unknown as Parameters<Paymish["products"]["createProduct"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'productName', 'productDescription', 'productPrice', 'quantityType', 'quantityStock', and 'isPhysical' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when creation fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid request payload.",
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
        await paymish.products.createProduct({
          businessId: "12345",
          productName: "New Product",
          productDescription: "Test description",
          productPrice: "100.00",
          quantityType: "unit",
          quantityStock: 50,
          isPhysical: true,
        });
        throw new Error("Expected createProduct to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid request payload.",
        });
      }
    });
  });

  describe("getProducts()", () => {
    test("should successfully retrieve products with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Products retrieved successfully",
        data: [{ id: 1, productName: "Sample Product" }],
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
        status: true,
        quantityType: "Limited",
        productPrice: "100.00",
      };

      const result = await paymish.products.getProducts(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-products?status=true&quantityType=Limited&productPrice=100.00",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve products without query parameters", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getProducts();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-products",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });
  });

  describe("getProductDetails()", () => {
    test("should successfully retrieve product details using productId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product details retrieved successfully",
        data: { id: "123", productName: "Sample Product" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getProductDetails("123");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-details?productId=123",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing productId inside an options object", async () => {
      const mockResponseBody = { status: "success", data: { id: "123" } };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getProductDetails({ productId: "123" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-details?productId=123",
        expect.any(Object)
      );
    });

    test("should throw early validation error if productId is missing", async () => {
      await expect(
        paymish.products.getProductDetails(
          undefined as unknown as Parameters<Paymish["products"]["getProductDetails"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'productId' is required to retrieve product details.");

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteProduct()", () => {
    test("should successfully delete/update product status (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product status updated successfully",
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
        productId: "123",
        status: false,
      };

      const result = await paymish.products.deleteProduct(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/delete-product",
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

    test("should throw early validation error if productId or status is missing", async () => {
      await expect(
        paymish.products.deleteProduct({
          productId: "123",
        } as unknown as Parameters<Paymish["products"]["deleteProduct"]>[0])
      ).rejects.toThrow("Invalid payload: 'productId' and 'status' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when deletion fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.deleteProduct({
          productId: "999",
          status: false,
        });
        throw new Error("Expected deleteProduct to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Product not found.",
        });
      }
    });
  });

  describe("archiveProduct()", () => {
    test("should successfully archive/unarchive product (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product status updated successfully",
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
        productId: "123",
        status: true,
      };

      const result = await paymish.products.archiveProduct(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/archive-product",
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

    test("should throw early validation error if productId or status is missing", async () => {
      await expect(
        paymish.products.archiveProduct({
          productId: "123",
        } as unknown as Parameters<Paymish["products"]["archiveProduct"]>[0])
      ).rejects.toThrow("Invalid payload: 'productId' and 'status' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when archive fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.archiveProduct({
          productId: "999",
          status: true,
        });
        throw new Error("Expected archiveProduct to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Product not found.",
        });
      }
    });
  });

  describe("updateProductDetails()", () => {
    test("should successfully update product details (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product updated successfully",
        data: { id: "123", productName: "Updated Product Name" },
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
        productId: "123",
        productName: "Updated Product Name",
        productDescription: "This is an updated product description.",
        productPrice: "150.00",
        quantityType: "Limited",
        quantityStock: 50,
        minOrder: 1,
        maxOrder: 10,
        lowStockAlert: true,
        notifyStock: 5,
        shareableUrl: "https://example.com/product/123",
        productBackgroundColor: "#FFFFFF",
        deliveryAddress: "Required",
        deliveryNote: "Optional",
        redirectAfterPaymentLink: "https://example.com/thank-you",
        successMessage: "Thank you for your purchase!",
        sendNotification: "email",
        isActive: true,
      };

      const result = await paymish.products.updateProductDetails(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/update-product-details",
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

    test("should throw early validation error if required fields are missing", async () => {
      await expect(
        paymish.products.updateProductDetails({
          productId: "123",
          productName: "Updated Product Name",
        } as unknown as Parameters<Paymish["products"]["updateProductDetails"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'productName', 'productDescription', 'productPrice', 'quantityType', 'quantityStock', 'minOrder', 'maxOrder', 'lowStockAlert', 'notifyStock', 'shareableUrl', 'productBackgroundColor', 'deliveryAddress', 'deliveryNote', 'redirectAfterPaymentLink', 'successMessage', 'sendNotification', and 'isActive' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when update fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid request payload.",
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
        await paymish.products.updateProductDetails({
          productId: "123",
          productName: "Updated Product Name",
          productDescription: "This is an updated product description.",
          productPrice: "150.00",
          quantityType: "Limited",
          quantityStock: 50,
          minOrder: 1,
          maxOrder: 10,
          lowStockAlert: true,
          notifyStock: 5,
          shareableUrl: "https://example.com/product/123",
          productBackgroundColor: "#FFFFFF",
          deliveryAddress: "Required",
          deliveryNote: "Optional",
          redirectAfterPaymentLink: "https://example.com/thank-you",
          successMessage: "Thank you for your purchase!",
          sendNotification: "email",
          isActive: true,
        });
        throw new Error("Expected updateProductDetails to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid request payload.",
        });
      }
    });
  });

  describe("productUploadMedia()", () => {
    test("should successfully upload product media (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Media uploaded successfully",
        data: { url: "https://example.com/media.jpg" },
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
        productId: "123",
        media: "mock-file-stream",
      };

      const result = await paymish.products.productUploadMedia(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/product-upload-media",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: expect.any(FormData),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if productId or media is missing", async () => {
      await expect(
        paymish.products.productUploadMedia({
          productId: "123",
        } as unknown as Parameters<Paymish["products"]["productUploadMedia"]>[0])
      ).rejects.toThrow("Invalid payload: 'productId' and 'media' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when media upload fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid file format.",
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
        await paymish.products.productUploadMedia({
          productId: "123",
          media: "invalid-file",
        });
        throw new Error("Expected productUploadMedia to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid file format.",
        });
      }
    });
  });

  describe("getProductMedia()", () => {
    test("should successfully retrieve product media using productId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product media retrieved successfully",
        data: [{ id: 1, url: "https://example.com/media.jpg" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getProductMedia("123");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-media?productId=123",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing productId inside an options object", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getProductMedia({ productId: "123" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-media?productId=123",
        expect.any(Object)
      );
    });

    test("should throw early validation error if productId is missing", async () => {
      await expect(
        paymish.products.getProductMedia(
          undefined as unknown as Parameters<Paymish["products"]["getProductMedia"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'productId' is required to retrieve product media.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when retrieval fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.getProductMedia("999");
        throw new Error("Expected getProductMedia to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Product not found.",
        });
      }
    });
  });

  describe("deleteProductMedia()", () => {
    test("should successfully delete/update product media status (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product media status updated successfully",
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
        mediaId: "media_123",
        status: false,
      };

      const result = await paymish.products.deleteProductMedia(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/delete-product-media",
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

    test("should throw early validation error if mediaId or status is missing", async () => {
      await expect(
        paymish.products.deleteProductMedia({
          mediaId: "media_123",
        } as unknown as Parameters<Paymish["products"]["deleteProductMedia"]>[0])
      ).rejects.toThrow("Invalid payload: 'mediaId' and 'status' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when deletion fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Media not found.",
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
        await paymish.products.deleteProductMedia({
          mediaId: "invalid_media",
          status: false,
        });
        throw new Error("Expected deleteProductMedia to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Media not found.",
        });
      }
    });
  });

  describe("getProductInventoryDetails()", () => {
    test("should successfully retrieve product inventory details using productId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Product inventory details retrieved successfully",
        data: { productId: "123", quantityStock: 50, quantityType: "Limited" },
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getProductInventoryDetails("123");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-inventory-details?productId=123",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing productId inside an options object", async () => {
      const mockResponseBody = { status: "success", data: { quantityStock: 10 } };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getProductInventoryDetails({ productId: "123" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-product-inventory-details?productId=123",
        expect.any(Object)
      );
    });

    test("should throw early validation error if productId is missing", async () => {
      await expect(
        paymish.products.getProductInventoryDetails(
          undefined as unknown as Parameters<Paymish["products"]["getProductInventoryDetails"]>[0]
        )
      ).rejects.toThrow(
        "Invalid parameter: 'productId' is required to retrieve product inventory details."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when retrieval fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.getProductInventoryDetails("999");
        throw new Error(
          "Expected getProductInventoryDetails to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Product not found.",
        });
      }
    });
  });

  describe("addDigitalDownloadFiles()", () => {
    test("should successfully upload digital download files (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Digital download file uploaded successfully",
        data: { url: "https://example.com/download.zip" },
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
        productId: "123",
        media: "mock-zip-file-stream",
      };

      const result = await paymish.products.addDigitalDownloadFiles(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/add-digital-download-files",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: expect.any(FormData),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if productId or media is missing", async () => {
      await expect(
        paymish.products.addDigitalDownloadFiles({
          productId: "123",
        } as unknown as Parameters<Paymish["products"]["addDigitalDownloadFiles"]>[0])
      ).rejects.toThrow("Invalid payload: 'productId' and 'media' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when upload fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid file format.",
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
        await paymish.products.addDigitalDownloadFiles({
          productId: "123",
          media: "invalid-file",
        });
        throw new Error(
          "Expected addDigitalDownloadFiles to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid file format.",
        });
      }
    });
  });

  describe("getDigitalDownloadFiles()", () => {
    test("should successfully retrieve digital download files using productId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Digital download files retrieved successfully",
        data: [{ id: 1, url: "https://example.com/download.zip" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getDigitalDownloadFiles("123");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-digital-download-files?productId=123",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing productId inside an options object", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getDigitalDownloadFiles({ productId: "123" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-digital-download-files?productId=123",
        expect.any(Object)
      );
    });

    test("should throw early validation error if productId is missing", async () => {
      await expect(
        paymish.products.getDigitalDownloadFiles(
          undefined as unknown as Parameters<Paymish["products"]["getDigitalDownloadFiles"]>[0]
        )
      ).rejects.toThrow(
        "Invalid parameter: 'productId' is required to retrieve digital download files."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when retrieval fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.getDigitalDownloadFiles("999");
        throw new Error(
          "Expected getDigitalDownloadFiles to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Product not found.",
        });
      }
    });
  });

  describe("renameDigitalDownloadFiles()", () => {
    test("should successfully rename digital download file (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Digital download file renamed successfully",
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
        productId: "143",
        digitalDownloadFileId: "29",
        fileName: "new-file-name.png",
      };

      const result = await paymish.products.renameDigitalDownloadFiles(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/rename-digital-download-files",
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

    test("should throw early validation error if required fields are missing", async () => {
      await expect(
        paymish.products.renameDigitalDownloadFiles({
          productId: "143",
          fileName: "new-file-name.png",
        } as unknown as Parameters<Paymish["products"]["renameDigitalDownloadFiles"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'digitalDownloadFileId', and 'fileName' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when renaming fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "File not found.",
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
        await paymish.products.renameDigitalDownloadFiles({
          productId: "143",
          digitalDownloadFileId: "999",
          fileName: "new-file-name.png",
        });
        throw new Error(
          "Expected renameDigitalDownloadFiles to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "File not found.",
        });
      }
    });
  });

  describe("deleteDigitalDownloadFiles()", () => {
    test("should successfully delete/update digital download file status (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Digital download file status updated successfully",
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
        productId: "143",
        digitalDownloadFileId: "29",
        status: false,
      };

      const result = await paymish.products.deleteDigitalDownloadFiles(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/delete-digital-download-files",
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
        paymish.products.deleteDigitalDownloadFiles({
          productId: "143",
          status: false,
        } as unknown as Parameters<Paymish["products"]["deleteDigitalDownloadFiles"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'digitalDownloadFileId', and 'status' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when deletion fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "File not found.",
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
        await paymish.products.deleteDigitalDownloadFiles({
          productId: "143",
          digitalDownloadFileId: "999",
          status: false,
        });
        throw new Error(
          "Expected deleteDigitalDownloadFiles to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "File not found.",
        });
      }
    });
  });

  describe("setDownloadLinkExpiry()", () => {
    test("should successfully set download link expiry (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Download link expiry updated successfully",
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
        productId: "143",
        isDownloadLinkExpiry: true,
        downloadLinkExpiryDuration: "30",
      };

      const result = await paymish.products.setDownloadLinkExpiry(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/set-download-link-expiry",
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

    test("should throw early validation error if required fields are missing", async () => {
      await expect(
        paymish.products.setDownloadLinkExpiry({
          productId: "143",
        } as unknown as Parameters<Paymish["products"]["setDownloadLinkExpiry"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'isDownloadLinkExpiry', and 'downloadLinkExpiryDuration' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.setDownloadLinkExpiry({
          productId: "999",
          isDownloadLinkExpiry: true,
          downloadLinkExpiryDuration: "30",
        });
        throw new Error("Expected setDownloadLinkExpiry to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Product not found.",
        });
      }
    });
  });

  describe("addDeliveryFees()", () => {
    test("should successfully add delivery fees (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Delivery fees added successfully",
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
        productId: "143",
        location: "New York",
        fees: "15.00",
      };

      const result = await paymish.products.addDeliveryFees(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/add-delivery-fees",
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
        paymish.products.addDeliveryFees({
          productId: "143",
        } as unknown as Parameters<Paymish["products"]["addDeliveryFees"]>[0])
      ).rejects.toThrow("Invalid payload: 'productId', 'location', and 'fees' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.addDeliveryFees({
          productId: "999",
          location: "New York",
          fees: "15.00",
        });
        throw new Error("Expected addDeliveryFees to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Product not found.",
        });
      }
    });
  });

  describe("getDeliveryFees()", () => {
    test("should successfully retrieve delivery fees using productId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Delivery fees retrieved successfully",
        data: [{ location: "New York", fees: "15.00" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getDeliveryFees("143");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-delivery-fees?productId=143",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing productId inside an options object", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getDeliveryFees({ productId: "143" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-delivery-fees?productId=143",
        expect.any(Object)
      );
    });

    test("should throw early validation error if productId is missing", async () => {
      await expect(
        paymish.products.getDeliveryFees(
          undefined as unknown as Parameters<Paymish["products"]["getDeliveryFees"]>[0]
        )
      ).rejects.toThrow("Invalid parameter: 'productId' is required to retrieve delivery fees.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when retrieval fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Product not found.",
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
        await paymish.products.getDeliveryFees("999");
        throw new Error("Expected getDeliveryFees to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Product not found.",
        });
      }
    });
  });

  describe("updateDeliveryFees()", () => {
    test("should successfully update delivery fees (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Delivery fees updated successfully",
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
        productId: "143",
        deliveryFeesId: "22",
        location: "Kaduna State",
        fees: "25.00",
      };

      const result = await paymish.products.updateDeliveryFees(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/update-delivery-fees",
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

    test("should throw early validation error if required fields are missing", async () => {
      await expect(
        paymish.products.updateDeliveryFees({
          productId: "143",
          deliveryFeesId: "22",
        } as unknown as Parameters<Paymish["products"]["updateDeliveryFees"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'deliveryFeesId', 'location', and 'fees' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when update fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Delivery fee record not found.",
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
        await paymish.products.updateDeliveryFees({
          productId: "143",
          deliveryFeesId: "999",
          location: "Kaduna State",
          fees: "25.00",
        });
        throw new Error("Expected updateDeliveryFees to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Delivery fee record not found.",
        });
      }
    });
  });

  describe("deleteDeliveryFees()", () => {
    test("should successfully delete/update delivery fee status (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Delivery fee status updated successfully",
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
        productId: "143",
        deliveryFeesId: "22",
        status: false,
      };

      const result = await paymish.products.deleteDeliveryFees(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/delete-delivery-fees",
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
        paymish.products.deleteDeliveryFees({
          productId: "143",
          status: false,
        } as unknown as Parameters<Paymish["products"]["deleteDeliveryFees"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'productId', 'deliveryFeesId', and 'status' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when deletion fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Delivery fee record not found.",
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
        await paymish.products.deleteDeliveryFees({
          productId: "143",
          deliveryFeesId: "999",
          status: false,
        });
        throw new Error("Expected deleteDeliveryFees to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Delivery fee record not found.",
        });
      }
    });
  });

  describe("slugExist()", () => {
    test("should successfully check slug existence using slug string (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        exists: false,
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.slugExist("my-product-slug");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/slugExist",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: JSON.stringify({ slug: "my-product-slug" }),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should support passing slug inside an options/payload object", async () => {
      const mockResponseBody = { status: "success", exists: true };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.slugExist({ slug: "existing-slug" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/slugExist",
        expect.objectContaining({
          body: JSON.stringify({ slug: "existing-slug" }),
        })
      );
    });

    test("should throw early validation error if slug is missing", async () => {
      await expect(
        paymish.products.slugExist(
          undefined as unknown as Parameters<Paymish["products"]["slugExist"]>[0]
        )
      ).rejects.toThrow("Invalid payload: 'slug' is required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid slug format.",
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
        await paymish.products.slugExist("invalid@slug!");
        throw new Error("Expected slugExist to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid slug format.",
        });
      }
    });
  });

  describe("addDiscountCode()", () => {
    test("should successfully create a new discount code (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Discount code created successfully",
        data: { id: 1, code: "SUMMER20" },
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
        productId: 123,
        code: "SUMMER20",
        value: 20,
        discounttype: "percentage",
        minOrderAmount: 100,
        isActive: true,
      };

      const result = await paymish.products.addDiscountCode(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/add-discount-code",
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

    test("should throw early validation error if code, value, or discounttype is missing", async () => {
      await expect(
        paymish.products.addDiscountCode({
          code: "SUMMER20",
        } as unknown as Parameters<Paymish["products"]["addDiscountCode"]>[0])
      ).rejects.toThrow("Invalid payload: 'code', 'value', and 'discounttype' are required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Discount code already exists.",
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
        await paymish.products.addDiscountCode({
          code: "EXISTING",
          value: 10,
          discounttype: "flat",
        } as unknown as Parameters<Paymish["products"]["addDiscountCode"]>[0]);
        throw new Error("Expected addDiscountCode to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Discount code already exists.",
        });
      }
    });
  });

  describe("getDiscountCodes()", () => {
    test("should successfully retrieve discount codes with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Discount codes retrieved successfully",
        data: [{ id: 1, code: "SUMMER20" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.products.getDiscountCodes({
        productId: "123",
        code: "SUMMER20",
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-discount-codes?productId=123&code=SUMMER20",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve discount codes without parameters", async () => {
      const mockResponseBody = { status: "success", data: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.getDiscountCodes();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/get-discount-codes",
        expect.any(Object)
      );
    });

    test("should throw PaymishError when retrieval fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Discount codes not found.",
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
        await paymish.products.getDiscountCodes({ code: "INVALID" });
        throw new Error("Expected getDiscountCodes to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Discount codes not found.",
        });
      }
    });
  });

  describe("updateDiscountCodeDetails()", () => {
    test("should successfully update discount code details (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Discount code details updated successfully",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const payload = { id: 1, value: 25 };
      const result = await paymish.products.updateDiscountCodeDetails(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/update-discount-code-details",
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

    test("should successfully update discount code details without parameters", async () => {
      const mockResponseBody = { status: "success", message: "Updated" };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.updateDiscountCodeDetails();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/update-discount-code-details",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({}),
        })
      );
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid discount code details.",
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
        await paymish.products.updateDiscountCodeDetails({ id: 999 });
        throw new Error(
          "Expected updateDiscountCodeDetails to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid discount code details.",
        });
      }
    });
  });

  describe("verifyDiscountCode()", () => {
    test("should successfully verify discount code with productId query param (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Discount code is valid",
        data: { discount: 20 },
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
        productId: "123",
        code: "SUMMER20",
      };

      const result = await paymish.products.verifyDiscountCode(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/verify-discount-code?productId=123",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            "Idempotency-Key": expect.stringMatching(/^sdk_auto_/),
          }),
          body: JSON.stringify({ code: "SUMMER20" }),
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully verify discount code without productId", async () => {
      const mockResponseBody = { status: "success", message: "Valid" };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      await paymish.products.verifyDiscountCode({ code: "SUMMER20" });

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/payment-service/external/v1/products/verify-discount-code",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ code: "SUMMER20" }),
        })
      );
    });

    test("should throw early validation error if code is missing", async () => {
      await expect(
        paymish.products.verifyDiscountCode({
          productId: "123",
        } as unknown as Parameters<Paymish["products"]["verifyDiscountCode"]>[0])
      ).rejects.toThrow("Invalid payload: 'code' is required.");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when verification fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid or expired discount code.",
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
        await paymish.products.verifyDiscountCode({ code: "EXPIRED" });
        throw new Error("Expected verifyDiscountCode to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid or expired discount code.",
        });
      }
    });
  });
});
