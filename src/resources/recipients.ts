import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type RecipientId = string | number;

export interface GetRecipientListParams {
  businessId: string | number;
  limit: number;
  page: number;
  status?: boolean;
  searchRecipientAccountName?: string;
}

export type RecipientCodeInput =
  | string
  | {
      recipientCode?: string;
      [key: string]: unknown;
    };

export type RecipientIdInput =
  | RecipientId
  | {
      recipientId?: RecipientId;
      [key: string]: unknown;
    };

export interface BlacklistRecipientPayload {
  recipientId: RecipientId;
  isBlackListed: boolean;
  [key: string]: unknown;
}

export interface RecipientRecord {
  id?: RecipientId;
  recipientId?: RecipientId;
  recipientCode?: string;
  businessId?: string | number;
  accountName?: string;
  accountNumber?: string;
  bankCode?: string;
  bankName?: string;
  status?: boolean;
  isBlackListed?: boolean;
  [key: string]: unknown;
}

export class Recipients {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a paginated list of transfer recipients for a business.
   * GET /api/transaction-service/external/v1/transfer/get-recipient-list
   */
  public async getRecipientList(
    params: GetRecipientListParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RecipientRecord[]>> {
    if (
      !params ||
      params.businessId === undefined ||
      params.businessId === null ||
      params.businessId === "" ||
      params.limit === undefined ||
      params.limit === null ||
      params.page === undefined ||
      params.page === null
    ) {
      throw new Error(
        "Invalid parameters: 'businessId', 'limit', and 'page' are required to retrieve the recipient list.",
      );
    }

    const searchParams = new URLSearchParams({
      businessId: String(params.businessId),
      limit: String(params.limit),
      page: String(params.page),
    });

    if (params.status !== undefined && params.status !== null) {
      searchParams.append("status", String(params.status));
    }

    if (
      params.searchRecipientAccountName !== undefined &&
      params.searchRecipientAccountName !== null &&
      params.searchRecipientAccountName !== ""
    ) {
      searchParams.append(
        "searchRecipientAccountName",
        String(params.searchRecipientAccountName),
      );
    }

    const endpoint = `/api/transaction-service/external/v1/transfer/get-recipient-list?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RecipientRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves details for a specific recipient by recipient code.
   * GET /api/transaction-service/external/v1/transfer/get-recipient-details
   */
  public async getRecipientDetails(
    identifier: RecipientCodeInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RecipientRecord>> {
    let recipientCode: string | undefined;

    if (identifier !== null && typeof identifier === "object") {
      recipientCode = identifier.recipientCode;
    } else {
      recipientCode = identifier;
    }

    if (
      recipientCode === undefined ||
      recipientCode === null ||
      recipientCode === ""
    ) {
      throw new Error(
        "Invalid parameter: 'recipientCode' is required to retrieve recipient details.",
      );
    }

    const searchParams = new URLSearchParams({
      recipientCode: String(recipientCode),
    });
    const endpoint = `/api/transaction-service/external/v1/transfer/get-recipient-details?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RecipientRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Deletes a transfer recipient by recipient ID.
   * DELETE /api/transaction-service/external/v1/transfer/recipient
   */
  public async deleteRecipient(
    identifier: RecipientIdInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RecipientRecord>> {
    let recipientId: RecipientId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      recipientId = identifier.recipientId;
    } else {
      recipientId = identifier;
    }

    if (
      recipientId === undefined ||
      recipientId === null ||
      recipientId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'recipientId' is required to delete a recipient.",
      );
    }

    const searchParams = new URLSearchParams({
      recipientId: String(recipientId),
    });
    const endpoint = `/api/transaction-service/external/v1/transfer/recipient?${searchParams.toString()}`;

    return this.client.request<ApiResponse<RecipientRecord>>(
      "DELETE",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Blacklists or unblacklists a transfer recipient.
   * POST /api/transaction-service/external/v1/transfer/blacklist-recipient
   */
  public async blacklistRecipient(
    payload: BlacklistRecipientPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<RecipientRecord>> {
    if (
      !payload ||
      payload.recipientId === undefined ||
      payload.recipientId === null ||
      payload.isBlackListed === undefined ||
      payload.isBlackListed === null
    ) {
      throw new Error(
        "Invalid payload: 'recipientId' and 'isBlackListed' are required.",
      );
    }

    const requestPayload: BlacklistRecipientPayload = {
      recipientId: payload.recipientId,
      isBlackListed: payload.isBlackListed,
    };

    return this.client.request<ApiResponse<RecipientRecord>>(
      "POST",
      "/api/transaction-service/external/v1/transfer/blacklist-recipient",
      requestPayload,
      options,
    );
  }
}

export default Recipients;
