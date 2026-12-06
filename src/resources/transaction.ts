import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type EntityId = number | string;

export interface GetTransactionDocumentsParams {
  businessId: EntityId;
  limit: number;
  page: number;
  reference?: string;
  transactionReference?: string;
  pageId?: string;
  status?: string;
  channel?: string;
  amount?: string | number;
  search?: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface TransactionWithCardPayload {
  businessId: EntityId;
  customerId: EntityId;
  planId: EntityId;
  channel: string;
  amount: number;
  cardNumber: number | string;
  expiryYear: number | string;
  expiryMonth: number | string;
  cvv: number | string;
  ipAddress?: string;
  fees?: number;
  message?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface NdDetailsPayload {
  [key: string]: unknown;
}

export interface TransactionWithNddPayload {
  businessId: EntityId;
  customerId: EntityId;
  planId: EntityId;
  channel: string;
  amount: number;
  ndd: NdDetailsPayload;
  ipAddress?: string;
  fees?: number;
  message?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface TransactionWithQrPayload {
  businessId: EntityId;
  customerId: EntityId;
  planId: EntityId;
  channel: string;
  amount: number;
  mch_no: string;
  sub_mch_no: string;
  ipAddress?: string;
  fees?: number;
  message?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface GetBankListParams {
  isLive?: boolean | string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface TransactionWithBankPayload {
  businessId: EntityId;
  customerId: EntityId;
  channel: string;
  amount: number;
  AccountNumber: string;
  DestinationInstitutionCode: string;
  pageId?: EntityId;
  orderId?: EntityId;
  ipAddress?: string;
  fees?: number;
  message?: string;
  location?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface VerifyBankDetailsPayload {
  DestinationInstitutionCode: string;
  AccountNumber: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface TransactionWithUssdPayload {
  businessId: EntityId;
  customerId: EntityId;
  channel: string;
  amount: number;
  pageId?: EntityId;
  orderId?: EntityId;
  ipAddress?: string;
  fees?: number;
  message?: string;
  location?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface VerifyUssdTransactionPayload {
  ussdTransactionId: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface RefundTransactionPayload {
  transactionRef: string;
  amount: number;
  [key: string]: unknown;
}

export interface GetRefundListParams {
  businessId: EntityId;
  limit: number;
  page: number;
  status?: string;
  amount?: number;
  filterAmount?: "gt" | "lt" | "eq" | string;
  from?: string;
  refundRefId?: string;
  to?: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface GetRefundDetailsParams {
  businessId: EntityId;
  reference?: string;
  refundId?: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface GetRefundByReferenceParams {
  businessId: EntityId;
  reference: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface VerifyAccountPayload {
  bankCode: string;
  accountNumber: string;
  [key: string]: unknown;
}

export interface GetDebitAccountsParams {
  isLive?: boolean | string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface GetScheduledTransactionsParams {
  scheduleId: string;
  isLive?: boolean | string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface TransactionRecord {
  id?: EntityId;
  reference?: string;
  transactionReference?: string;
  businessId?: EntityId;
  customerId?: EntityId;
  amount?: number;
  channel?: string;
  status?: string;
  [key: string]: unknown;
}

export interface BankListItem {
  code?: string;
  name?: string;
  institutionCode?: string;
  [key: string]: unknown;
}

export interface BankVerificationResult {
  accountName?: string;
  accountNumber?: string;
  destinationInstitutionCode?: string;
  [key: string]: unknown;
}

export interface AccountVerificationResult {
  accountName?: string;
  accountNumber?: string;
  bankCode?: string;
  [key: string]: unknown;
}

export interface RefundRecord {
  id?: EntityId;
  refundId?: string;
  refundRefId?: string;
  transactionRef?: string;
  reference?: string;
  businessId?: EntityId;
  amount?: number;
  status?: string;
  [key: string]: unknown;
}

export interface DebitAccountRecord {
  id?: EntityId;
  accountNumber?: string;
  accountName?: string;
  balance?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface ScheduledTransactionRecord {
  id?: EntityId;
  scheduleId?: string;
  status?: string;
  amount?: number;
  [key: string]: unknown;
}

export class Transaction {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a paginated list of transaction documents with required and optional query filters.
   * GET /api/transaction-service/external/v1/list
   */
  public async getDocuments(
    params: GetTransactionDocumentsParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord[]>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null ||
      params.limit === undefined ||
      params.limit === null ||
      params.page === undefined ||
      params.page === null
    ) {
      throw new Error(
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve transaction documents.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/list?${searchParams.toString()}`;

    return this.client.request<ApiResponse<TransactionRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Initiates a transaction with a card.
   * POST /api/transaction-service/external/v1/transaction-with-card
   */
  public async transactionWithCard(
    payload: TransactionWithCardPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !payload ||
      payload.businessId === undefined ||
      payload.businessId === null ||
      payload.customerId === undefined ||
      payload.customerId === null ||
      payload.planId === undefined ||
      payload.planId === null ||
      !payload.channel ||
      payload.amount === undefined ||
      payload.amount === null ||
      payload.cardNumber === undefined ||
      payload.cardNumber === null ||
      payload.expiryYear === undefined ||
      payload.expiryYear === null ||
      payload.expiryMonth === undefined ||
      payload.expiryMonth === null ||
      payload.cvv === undefined ||
      payload.cvv === null
    ) {
      throw new Error(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', 'cardNumber', 'expiryYear', 'expiryMonth', and 'cvv' are required.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-card",
      payload,
      options,
    );
  }

  /**
   * Creates a transaction with NDD (Direct Debit).
   * POST /api/transaction-service/external/v1/transaction-with-ndd
   */
  public async transactionWithNdd(
    payload: TransactionWithNddPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !payload ||
      payload.businessId === undefined ||
      payload.businessId === null ||
      payload.customerId === undefined ||
      payload.customerId === null ||
      payload.planId === undefined ||
      payload.planId === null ||
      !payload.channel ||
      payload.amount === undefined ||
      payload.amount === null ||
      !payload.ndd ||
      typeof payload.ndd !== "object"
    ) {
      throw new Error(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', and 'ndd' are required.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-ndd",
      payload,
      options,
    );
  }

  /**
   * Initiates a transaction with a QR code.
   * POST /api/transaction-service/external/v1/transaction-with-qr
   */
  public async transactionWithQr(
    payload: TransactionWithQrPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !payload ||
      payload.businessId === undefined ||
      payload.businessId === null ||
      payload.customerId === undefined ||
      payload.customerId === null ||
      payload.planId === undefined ||
      payload.planId === null ||
      !payload.channel ||
      payload.amount === undefined ||
      payload.amount === null ||
      !payload.mch_no ||
      !payload.sub_mch_no
    ) {
      throw new Error(
        "Invalid payload: 'businessId', 'customerId', 'planId', 'channel', 'amount', 'mch_no', and 'sub_mch_no' are required.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-qr",
      payload,
      options,
    );
  }

  /**
   * Retrieves the list of banks.
   * GET /api/transaction-service/external/v1/bank-list
   */
  public async getBankList(
    params: GetBankListParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<BankListItem[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/bank-list${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<BankListItem[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Creates a transaction with a bank.
   * POST /api/transaction-service/external/v1/transaction-with-bank
   */
  public async transactionWithBank(
    payload: TransactionWithBankPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !payload ||
      payload.businessId === undefined ||
      payload.businessId === null ||
      payload.customerId === undefined ||
      payload.customerId === null ||
      !payload.channel ||
      payload.amount === undefined ||
      payload.amount === null ||
      !payload.AccountNumber ||
      !payload.DestinationInstitutionCode
    ) {
      throw new Error(
        "Invalid payload: 'businessId', 'customerId', 'channel', 'amount', 'AccountNumber', and 'DestinationInstitutionCode' are required.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-bank",
      payload,
      options,
    );
  }

  /**
   * Verifies bank details (account number and destination institution code).
   * POST /api/transaction-service/external/v1/bank-verify
   */
  public async verifyBankDetails(
    payload: VerifyBankDetailsPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<BankVerificationResult>> {
    if (
      !payload ||
      !payload.DestinationInstitutionCode ||
      !payload.AccountNumber
    ) {
      throw new Error(
        "Invalid payload: 'DestinationInstitutionCode' and 'AccountNumber' are required to verify bank details.",
      );
    }

    return this.client.request<ApiResponse<BankVerificationResult>>(
      "POST",
      "/api/transaction-service/external/v1/bank-verify",
      payload,
      options,
    );
  }

  /**
   * Creates a transaction with USSD.
   * POST /api/transaction-service/external/v1/transaction-with-ussd
   */
  public async transactionWithUssd(
    payload: TransactionWithUssdPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !payload ||
      payload.businessId === undefined ||
      payload.businessId === null ||
      payload.customerId === undefined ||
      payload.customerId === null ||
      !payload.channel ||
      payload.amount === undefined ||
      payload.amount === null
    ) {
      throw new Error(
        "Invalid payload: 'businessId', 'customerId', 'channel', and 'amount' are required.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-ussd",
      payload,
      options,
    );
  }

  /**
   * Verifies a transaction initiated with USSD.
   * POST /api/transaction-service/external/v1/transaction-with-ussd-verify
   */
  public async verifyUssdTransaction(
    payload: VerifyUssdTransactionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (!payload || !payload.ussdTransactionId) {
      throw new Error(
        "Invalid payload: 'ussdTransactionId' is required to verify a USSD transaction.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transaction-with-ussd-verify",
      payload,
      options,
    );
  }

  /**
   * Refunds a transaction by transaction reference.
   * POST /api/transaction-service/external/v1/refund-transaction
   */
  public async refundTransaction(
    payload: RefundTransactionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RefundRecord>> {
    if (
      !payload ||
      !payload.transactionRef ||
      payload.amount === undefined ||
      payload.amount === null
    ) {
      throw new Error(
        "Invalid payload: 'transactionRef' and 'amount' are required to refund a transaction.",
      );
    }

    return this.client.request<ApiResponse<RefundRecord>>(
      "POST",
      "/api/transaction-service/external/v1/refund-transaction",
      payload,
      options,
    );
  }

  /**
   * Retrieves a paginated list of refunds with required and optional query filters.
   * GET /api/transaction-service/external/v1/refund-list
   */
  public async getRefundList(
    params: GetRefundListParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RefundRecord[]>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null ||
      params.limit === undefined ||
      params.limit === null ||
      params.page === undefined ||
      params.page === null
    ) {
      throw new Error(
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve the refund list.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/refund-list?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RefundRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves refund details using a business ID and either a transaction reference or a refund ID.
   * GET /api/transaction-service/external/v1/refund-details
   */
  public async getRefundDetails(
    params: GetRefundDetailsParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RefundRecord>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null ||
      (!params.reference && !params.refundId)
    ) {
      throw new Error(
        "Invalid parameters: 'businessId' and either 'reference' or 'refundId' are required to retrieve refund details.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/refund-details?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RefundRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves refund details by business ID and refund reference.
   * GET /api/transaction-service/external/v1/refund-by-reference
   */
  public async getRefundByReference(
    params: GetRefundByReferenceParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RefundRecord>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null ||
      !params.reference
    ) {
      throw new Error(
        "Invalid parameters: 'businessId' and 'reference' are required to retrieve refund details by reference.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/refund-by-reference?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RefundRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Verifies an account (e.g. for card refund or account resolution).
   * POST /api/transaction-service/external/v1/verify-account
   */
  public async verifyAccount(
    payload: VerifyAccountPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<AccountVerificationResult>> {
    if (!payload || !payload.bankCode || !payload.accountNumber) {
      throw new Error(
        "Invalid payload: 'bankCode' and 'accountNumber' are required to verify an account.",
      );
    }

    return this.client.request<ApiResponse<AccountVerificationResult>>(
      "POST",
      "/api/transaction-service/external/v1/verify-account",
      payload,
      options,
    );
  }

  /**
   * Retrieves debit accounts with balances.
   * GET /api/transaction-service/external/v1/debit-accounts
   */
  public async getDebitAccounts(
    params: GetDebitAccountsParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<DebitAccountRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/debit-accounts${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<DebitAccountRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves scheduled transactions.
   * GET /api/transaction-service/external/v1/scheduled-transactions
   */
  public async getScheduledTransactions(
    params: GetScheduledTransactionsParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<ScheduledTransactionRecord[]>> {
    if (!params || !params.scheduleId) {
      throw new Error(
        "Invalid parameters: 'scheduleId' is required to retrieve scheduled transactions.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/scheduled-transactions?${searchParams.toString()}`;

    return this.client.request<ApiResponse<ScheduledTransactionRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }
}

export default Transaction;
