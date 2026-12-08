import Paymish, { PaymishError } from "../src/index.js";

describe("Transaction Resource", () => {
  let paymish: Paymish;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    paymish = new Paymish({ baseUrl: "https://api.paymish.com" });
    jest.clearAllMocks();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  describe("getDocuments()", () => {
    test("should successfully retrieve transaction documents with required and optional query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Documents retrieved successfully",
        data: [{ id: 1, reference: "REF_123" }],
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
        businessId: 100,
        limit: 10,
        page: 1,
        status: "completed",
        channel: "CARD",
      };

      const result = await paymish.transaction.getDocuments(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/list?businessId=100&limit=10&page=1&status=completed&channel=CARD",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if required parameters (businessId, limit, page) are missing", async () => {
      await expect(
        paymish.transaction.getDocuments({
          businessId: 100,
        } as unknown as Parameters<Paymish["transaction"]["getDocuments"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve transaction documents."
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
        await paymish.transaction.getDocuments({
          businessId: 100,
          limit: 10,
          page: 1,
        });
        throw new Error("Expected getDocuments to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid query parameters.",
        });
      }
    });
  });

  describe("transactionWithCard()", () => {
    test("should successfully execute a transaction with card (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Transaction successful",
        data: { reference: "TRX_CARD_123" },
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
        businessId: 24,
        customerId: 5,
        planId: 5,
        channel: "card",
        amount: 100,
        cardNumber: 5123450161003312,
        expiryYear: 2024,
        expiryMonth: 12,
        cvv: 123,
      };

      const result = await paymish.transaction.transactionWithCard(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-card",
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

    test("should throw early validation error if required card transaction fields are missing", async () => {
      await expect(
        paymish.transaction.transactionWithCard({
          businessId: 24,
        } as unknown as Parameters<Paymish["transaction"]["transactionWithCard"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', 'cardNumber', 'expiryYear', 'expiryMonth', and 'cvv' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Card charge failed.",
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
        await paymish.transaction.transactionWithCard({
          businessId: 24,
          customerId: 5,
          planId: 5,
          channel: "card",
          amount: 100,
          cardNumber: 5123450161003312,
          expiryYear: 2024,
          expiryMonth: 12,
          cvv: 123,
        });
        throw new Error("Expected transactionWithCard to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Card charge failed.",
        });
      }
    });
  });

  describe("transactionWithNdd()", () => {
    test("should successfully create a transaction with NDD (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "NDD transaction initiated successfully",
        data: { reference: "TRX_NDD_123" },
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
        businessId: 8,
        customerId: 165,
        planId: 10,
        channel: "NDD",
        amount: 152,
        ndd: { mandateId: "MND_123" },
        message: "Test message",
      };

      const result = await paymish.transaction.transactionWithNdd(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-ndd",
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

    test("should throw early validation error if required NDD transaction fields are missing", async () => {
      await expect(
        paymish.transaction.transactionWithNdd({
          businessId: 8,
        } as unknown as Parameters<Paymish["transaction"]["transactionWithNdd"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', and 'ndd' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid NDD mandate details.",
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
        await paymish.transaction.transactionWithNdd({
          businessId: 8,
          customerId: 165,
          planId: 10,
          channel: "NDD",
          amount: 152,
          ndd: {},
        });
        throw new Error("Expected transactionWithNdd to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid NDD mandate details.",
        });
      }
    });
  });

  describe("transactionWithQr()", () => {
    test("should successfully initiate a transaction with QR (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "QR transaction initiated successfully",
        data: { reference: "TRX_QR_123" },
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
        businessId: 8,
        customerId: 165,
        planId: 10,
        channel: "NQR",
        amount: 152,
        mch_no: "M0000005463",
        sub_mch_no: "S0000007263",
      };

      const result = await paymish.transaction.transactionWithQr(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-qr",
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

    test("should throw early validation error if required QR transaction fields are missing", async () => {
      await expect(
        paymish.transaction.transactionWithQr({
          businessId: 8,
        } as unknown as Parameters<Paymish["transaction"]["transactionWithQr"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', 'mch_no', and 'sub_mch_no' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid merchant QR details.",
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
        await paymish.transaction.transactionWithQr({
          businessId: 8,
          customerId: 165,
          planId: 10,
          channel: "NQR",
          amount: 152,
          mch_no: "M0000005463",
          sub_mch_no: "S0000007263",
        });
        throw new Error("Expected transactionWithQr to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid merchant QR details.",
        });
      }
    });
  });

  describe("getBankList()", () => {
    test("should successfully retrieve bank list without query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Banks retrieved successfully",
        data: [{ id: 1, name: "Access Bank" }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.transaction.getBankList();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/bank-list",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve bank list with query parameters (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Banks retrieved successfully",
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

      const result = await paymish.transaction.getBankList({ isLive: true });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/bank-list?isLive=true",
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
        message: "Failed to retrieve bank list.",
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
        await paymish.transaction.getBankList({
          isLive: "invalid" as unknown as boolean,
        });
        throw new Error("Expected getBankList to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to retrieve bank list.",
        });
      }
    });
  });

  describe("transactionWithBank()", () => {
    test("should successfully create a transaction with bank (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Bank transaction initiated successfully",
        data: { reference: "TRX_BANK_123" },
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
        businessId: 18,
        customerId: 8,
        channel: "NIBSS",
        amount: 100,
        AccountNumber: "1780004070",
        DestinationInstitutionCode: "999998",
      };

      const result = await paymish.transaction.transactionWithBank(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-bank",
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

    test("should throw early validation error if required bank transaction fields are missing", async () => {
      await expect(
        paymish.transaction.transactionWithBank({
          businessId: 18,
        } as unknown as Parameters<Paymish["transaction"]["transactionWithBank"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'customerId', 'channel', 'amount', 'AccountNumber', and 'DestinationInstitutionCode' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid bank account details.",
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
        await paymish.transaction.transactionWithBank({
          businessId: 18,
          customerId: 8,
          channel: "NIBSS",
          amount: 100,
          AccountNumber: "1780004070",
          DestinationInstitutionCode: "999998",
        });
        throw new Error("Expected transactionWithBank to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid bank account details.",
        });
      }
    });
  });

  describe("verifyBankDetails()", () => {
    test("should successfully verify bank details (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Account verified successfully",
        data: { accountName: "John Doe", accountNumber: "0051762787" },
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
        DestinationInstitutionCode: "999998",
        AccountNumber: "0051762787",
        isLive: false,
      };

      const result = await paymish.transaction.verifyBankDetails(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/bank-verify",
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
        paymish.transaction.verifyBankDetails({
          AccountNumber: "0051762787",
        } as unknown as Parameters<Paymish["transaction"]["verifyBankDetails"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'DestinationInstitutionCode' and 'AccountNumber' are required to verify bank details."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Account resolution failed.",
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
        await paymish.transaction.verifyBankDetails({
          DestinationInstitutionCode: "999998",
          AccountNumber: "0000000000",
        });
        throw new Error("Expected verifyBankDetails to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Account resolution failed.",
        });
      }
    });
  });

  describe("transactionWithUssd()", () => {
    test("should successfully create a transaction with USSD (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "USSD transaction initiated successfully",
        data: { reference: "TRX_USSD_123" },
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
        businessId: 18,
        customerId: 8,
        channel: "USSD",
        amount: 100,
        message: "message",
      };

      const result = await paymish.transaction.transactionWithUssd(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-ussd",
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

    test("should throw early validation error if required USSD transaction fields are missing", async () => {
      await expect(
        paymish.transaction.transactionWithUssd({
          businessId: 18,
        } as unknown as Parameters<Paymish["transaction"]["transactionWithUssd"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'businessId', 'customerId', 'channel', and 'amount' are required."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid USSD request details.",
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
        await paymish.transaction.transactionWithUssd({
          businessId: 18,
          customerId: 8,
          channel: "USSD",
          amount: 100,
        });
        throw new Error("Expected transactionWithUssd to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid USSD request details.",
        });
      }
    });
  });

  describe("verifyUssdTransaction()", () => {
    test("should successfully verify USSD transaction (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "USSD transaction verified successfully",
        data: { status: "completed" },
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
        ussdTransactionId: "24091010410290301050",
        isLive: false,
      };

      const result = await paymish.transaction.verifyUssdTransaction(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/transaction-with-ussd-verify",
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

    test("should throw early validation error if ussdTransactionId is missing", async () => {
      await expect(
        paymish.transaction.verifyUssdTransaction(
          {} as unknown as Parameters<Paymish["transaction"]["verifyUssdTransaction"]>[0]
        )
      ).rejects.toThrow(
        "Invalid payload: 'ussdTransactionId' is required to verify a USSD transaction."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "USSD transaction not found or invalid ID.",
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
        await paymish.transaction.verifyUssdTransaction({
          ussdTransactionId: "invalid_id",
        });
        throw new Error("Expected verifyUssdTransaction to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "USSD transaction not found or invalid ID.",
        });
      }
    });
  });

  describe("refundTransaction()", () => {
    test("should successfully initiate a transaction refund (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Transaction refund initiated successfully",
        data: { refundReference: "RFD_12345" },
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
        transactionRef: "TXN_waTjNBitbamwNnLuavU1xd",
        amount: 100,
      };

      const result = await paymish.transaction.refundTransaction(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/refund-transaction",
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

    test("should throw early validation error if transactionRef or amount is missing", async () => {
      await expect(
        paymish.transaction.refundTransaction({
          transactionRef: "TXN_waTjNBitbamwNnLuavU1xd",
        } as unknown as Parameters<Paymish["transaction"]["refundTransaction"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'transactionRef' and 'amount' are required to refund a transaction."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Transaction cannot be refunded.",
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
        await paymish.transaction.refundTransaction({
          transactionRef: "TXN_waTjNBitbamwNnLuavU1xd",
          amount: 100,
        });
        throw new Error("Expected refundTransaction to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Transaction cannot be refunded.",
        });
      }
    });
  });

  describe("getRefundList()", () => {
    test("should successfully retrieve refund list with required and optional query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Refund list retrieved successfully",
        data: [{ id: 1, refundRefId: "RFD_12345", amount: 100 }],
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
        businessId: 100,
        limit: 10,
        page: 1,
        status: "completed",
        filterAmount: "gt",
        amount: 50,
      };

      const result = await paymish.transaction.getRefundList(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/refund-list?businessId=100&limit=10&page=1&status=completed&filterAmount=gt&amount=50",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if required query params are missing", async () => {
      await expect(
        paymish.transaction.getRefundList({
          businessId: 100,
        } as unknown as Parameters<Paymish["transaction"]["getRefundList"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve the refund list."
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
        await paymish.transaction.getRefundList({
          businessId: 100,
          limit: 10,
          page: 1,
        });
        throw new Error("Expected getRefundList to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid query parameters.",
        });
      }
    });
  });

  describe("getRefundDetails()", () => {
    test("should successfully retrieve refund details using businessId and reference (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Refund details retrieved successfully",
        data: { refundRefId: "RFD_12345", status: "completed" },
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
        businessId: 100,
        reference: "TXN_waTjNBitbamwNnLuavU1xd",
      };

      const result = await paymish.transaction.getRefundDetails(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/refund-details?businessId=100&reference=TXN_waTjNBitbamwNnLuavU1xd",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve refund details using businessId and refundId (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Refund details retrieved successfully",
        data: { refundRefId: "RFD_12345" },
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
        businessId: 100,
        refundId: "RFD_12345",
      };

      const result = await paymish.transaction.getRefundDetails(params);

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/refund-details?businessId=100&refundId=RFD_12345",
        expect.any(Object)
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if businessId is missing or both reference and refundId are missing", async () => {
      await expect(
        paymish.transaction.getRefundDetails({
          businessId: 100,
        } as unknown as Parameters<Paymish["transaction"]["getRefundDetails"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'businessId' and either 'reference' or 'refundId' are required to retrieve refund details."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Refund not found.",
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
        await paymish.transaction.getRefundDetails({
          businessId: 100,
          refundId: "INVALID_RFD",
        });
        throw new Error("Expected getRefundDetails to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Refund not found.",
        });
      }
    });
  });

  describe("getRefundByReference()", () => {
    test("should successfully retrieve refund details by reference (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Refund details retrieved successfully",
        data: { reference: "REF_98765", amount: 100 },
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
        businessId: 100,
        reference: "REF_98765",
      };

      const result = await paymish.transaction.getRefundByReference(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/refund-by-reference?businessId=100&reference=REF_98765",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if businessId or reference is missing", async () => {
      await expect(
        paymish.transaction.getRefundByReference({
          businessId: 100,
        } as unknown as Parameters<Paymish["transaction"]["getRefundByReference"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'businessId' and 'reference' are required to retrieve refund details by reference."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (404 Not Found)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Refund reference not found.",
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
        await paymish.transaction.getRefundByReference({
          businessId: 100,
          reference: "INVALID_REF",
        });
        throw new Error("Expected getRefundByReference to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 404,
          message: "Refund reference not found.",
        });
      }
    });
  });

  describe("verifyAccount()", () => {
    test("should successfully verify account (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Account verified successfully",
        data: { accountName: "Jane Doe", accountNumber: "1234567890" },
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
        bankCode: "058",
        accountNumber: "1234567890",
      };

      const result = await paymish.transaction.verifyAccount(payload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/verify-account",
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

    test("should throw early validation error if bankCode or accountNumber is missing", async () => {
      await expect(
        paymish.transaction.verifyAccount({
          bankCode: "058",
        } as unknown as Parameters<Paymish["transaction"]["verifyAccount"]>[0])
      ).rejects.toThrow(
        "Invalid payload: 'bankCode' and 'accountNumber' are required to verify an account."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Account verification failed.",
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
        await paymish.transaction.verifyAccount({
          bankCode: "058",
          accountNumber: "0000000000",
        });
        throw new Error("Expected verifyAccount to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Account verification failed.",
        });
      }
    });
  });

  describe("getDebitAccounts()", () => {
    test("should successfully retrieve debit accounts without query params (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Debit accounts retrieved successfully",
        data: [{ accountNumber: "1234567890", balance: 50000 }],
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header: string) => (header === "content-type" ? "application/json" : null),
        },
        json: jest.fn().mockResolvedValueOnce(mockResponseBody),
      });

      const result = await paymish.transaction.getDebitAccounts();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/debit-accounts",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should successfully retrieve debit accounts with isLive query parameter (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Debit accounts retrieved successfully",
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

      const result = await paymish.transaction.getDebitAccounts({ isLive: "true" });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/debit-accounts?isLive=true",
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
        message: "Failed to retrieve debit accounts.",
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
        await paymish.transaction.getDebitAccounts({ isLive: "invalid" });
        throw new Error("Expected getDebitAccounts to throw PaymishError, but it succeeded.");
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Failed to retrieve debit accounts.",
        });
      }
    });
  });

  describe("getScheduledTransactions()", () => {
    test("should successfully retrieve scheduled transactions with scheduleId and isLive (200 OK)", async () => {
      const mockResponseBody = {
        status: "success",
        message: "Scheduled transactions retrieved successfully",
        data: [{ scheduleId: "sch_123", amount: 5000 }],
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
        scheduleId: "sch_123",
        isLive: "true",
      };

      const result = await paymish.transaction.getScheduledTransactions(params);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.paymish.com/api/transaction-service/external/v1/scheduled-transactions?scheduleId=sch_123&isLive=true",
        expect.objectContaining({
          method: "GET",
          signal: expect.any(AbortSignal),
        })
      );

      expect(result).toEqual(mockResponseBody);
    });

    test("should throw early validation error if scheduleId is missing", async () => {
      await expect(
        paymish.transaction.getScheduledTransactions({
          isLive: "true",
        } as unknown as Parameters<Paymish["transaction"]["getScheduledTransactions"]>[0])
      ).rejects.toThrow(
        "Invalid parameters: 'scheduleId' is required to retrieve scheduled transactions."
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("should throw PaymishError when request fails (400 Bad Request)", async () => {
      const mockErrorBody = {
        status: "error",
        message: "Invalid schedule ID.",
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
        await paymish.transaction.getScheduledTransactions({
          scheduleId: "invalid_sch",
        });
        throw new Error(
          "Expected getScheduledTransactions to throw PaymishError, but it succeeded."
        );
      } catch (error) {
        expect(error).toBeInstanceOf(PaymishError);
        expect(error).toMatchObject({
          statusCode: 400,
          message: "Invalid schedule ID.",
        });
      }
    });
  });
});
