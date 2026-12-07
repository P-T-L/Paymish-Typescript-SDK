import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type EntityId = number | string;

export interface TransfersListParams {
  businessId?: EntityId;
  page?: number;
  limit?: number;
  status?: string;
  transferReference?: string;
  [key: string]: string | number | boolean | undefined | null;
}

export interface TransferSummaryRecord {
  id?: EntityId;
  transferCode?: string;
  transferReference?: string;
  amount?: number;
  status?: string;
  [key: string]: unknown;
}

export interface TransferRecipientRecord {
  id?: EntityId;
  recipientCode?: string;
  name?: string;
  accountNumber?: string;
  bankCode?: string;
  bankName?: string;
  [key: string]: unknown;
}

export class Transfers {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a list of transfers.
   * GET /api/transaction-service/external/v1/get-transfer-list
   */
  public async listTransfers(
    params: TransfersListParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferSummaryRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/get-transfer-list${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<TransferSummaryRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves a list of recipients.
   * GET /api/transaction-service/external/v1/get-recipient-list
   */
  public async listRecipients(
    params: TransfersListParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransferRecipientRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/get-recipient-list${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<TransferRecipientRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }
}

export default Transfers;
