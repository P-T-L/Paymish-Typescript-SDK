import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type EntityId = number | string;

export interface TransferQueryParams {
  [key: string]: string | number | boolean | undefined | null;
}

export interface TransferBankItem {
  code?: string;
  bankCode?: string;
  name?: string;
  bankName?: string;
  [key: string]: unknown;
}

export interface CreateSingleTransferPayload {
  amount: number;
  bankCode: string;
  bankName?: string;
  accountNumber: string;
  accountName: string;
  emailAddress: string;
  transferNote?: string;
  transferReference: string;
  [key: string]: unknown;
}

export interface GetTransferListParams {
  businessId: EntityId;
  limit: number;
  page: number;
  transferReference?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface GetTransferBalanceParams {
  businessId: EntityId;
  [key: string]: string | number | boolean | undefined | null;
}

export interface GetTransferDetailsParams {
  transferCode: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface BulkTransferItem {
  amount: number;
  bankCode: string;
  accountNumber: string;
  accountName?: string;
  emailAddress?: string;
  transferNote?: string;
  transferReference?: string;
  [key: string]: unknown;
}

export interface SubmitBulkTransferPayload {
  debitBankCode: string;
  debitAccountNumber: string;
  data: BulkTransferItem[];
  [key: string]: unknown;
}

export interface TransferRecord {
  id?: EntityId;
  transferCode?: string;
  transferReference?: string;
  amount?: number;
  bankCode?: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  status?: string;
  [key: string]: unknown;
}

export interface TransferBalanceData {
  businessId?: EntityId;
  balance?: number;
  currency?: string;
  [key: string]: unknown;
}

export class Transfer {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves the list of banks for transfers.
   * GET /api/transaction-service/external/v1/transfer/all-banks
   */
  public async getAllBanks(
    params: TransferQueryParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferBankItem[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/transfer/all-banks${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<TransferBankItem[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Initiates a single transfer to a user.
   * POST /api/transaction-service/external/v1/transfer/create-single-transfer
   */
  public async createSingleTransfer(
    payload: CreateSingleTransferPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferRecord>> {
    if (
      !payload ||
      payload.amount === undefined ||
      payload.amount === null ||
      !payload.bankCode ||
      !payload.accountNumber ||
      !payload.accountName ||
      !payload.emailAddress ||
      !payload.transferReference
    ) {
      throw new Error(
        "Invalid payload: 'amount', 'bankCode', 'accountNumber', 'accountName', 'emailAddress', and 'transferReference' are required to create a single transfer.",
      );
    }

    return this.client.request<ApiResponse<TransferRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transfer/create-single-transfer",
      payload,
      options,
    );
  }

  /**
   * Retrieves a paginated list of transfers with required and optional query filters.
   * GET /api/transaction-service/external/v1/transfer/get-transfer-list
   */
  public async getTransferList(
    params: GetTransferListParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferRecord[]>> {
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
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve the transfer list.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/transfer/get-transfer-list?${searchParams.toString()}`;

    return this.client.request<ApiResponse<TransferRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves the transfer balance for a business.
   * GET /api/transaction-service/external/v1/transfer/balance
   */
  public async getBalance(
    params: GetTransferBalanceParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferBalanceData>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null
    ) {
      throw new Error(
        "Invalid parameters: 'businessId' is required to retrieve the balance.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/transfer/balance?${searchParams.toString()}`;

    return this.client.request<ApiResponse<TransferBalanceData>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves transfer details.
   * GET /api/transaction-service/external/v1/transfer/transfer-details
   */
  public async getTransferDetails(
    params: GetTransferDetailsParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferRecord>> {
    if (!params || !params.transferCode) {
      throw new Error(
        "Invalid parameters: 'transferCode' is required to retrieve transfer details.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/transaction-service/external/v1/transfer/transfer-details?${searchParams.toString()}`;

    return this.client.request<ApiResponse<TransferRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Submits a bulk transfer.
   * POST /api/transaction-service/external/v1/transfer/submit-bulk-transfer
   */
  public async submitBulkTransfer(
    payload: SubmitBulkTransferPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferRecord>> {
    if (
      !payload ||
      !payload.debitBankCode ||
      !payload.debitAccountNumber ||
      !Array.isArray(payload.data)
    ) {
      throw new Error(
        "Invalid payload: 'debitBankCode', 'debitAccountNumber', and 'data' (array) are required to submit a bulk transfer.",
      );
    }

    return this.client.request<ApiResponse<TransferRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transfer/submit-bulk-transfer",
      payload,
      options,
    );
  }
}

export default Transfer;
