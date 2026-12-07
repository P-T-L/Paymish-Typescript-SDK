import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type TransactionId = number | string;

export type QueryParamValue = string | number | boolean | undefined | null;

export interface TransactionQueryParams {
  businessId?: TransactionId;
  from?: string;
  to?: string;
  status?: string;
  [key: string]: QueryParamValue;
}

export interface TransactionRecord {
  id?: TransactionId;
  reference?: string;
  businessId?: TransactionId;
  amount?: number;
  status?: string;
  channel?: string;
  [key: string]: unknown;
}

export interface TransactionStatistics {
  totalCount?: number;
  totalAmount?: number;
  [key: string]: unknown;
}

export interface PayPlusBankItem {
  code?: string;
  name?: string;
  [key: string]: unknown;
}

export class Transactions {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Verifies a transaction by its reference.
   * GET /api/transaction-service/external/v1/verify/{reference}
   */
  public async verifyTransaction(
    reference: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (
      !reference ||
      typeof reference !== "string" ||
      reference.trim() === ""
    ) {
      throw new Error(
        "Invalid parameter: 'reference' is required as a non-empty string to verify a transaction.",
      );
    }

    return this.client.request<ApiResponse<TransactionRecord>>(
      "GET",
      `/api/transaction-service/external/v1/verify/${encodeURIComponent(reference)}`,
      null,
      options,
    );
  }

  /**
   * Retrieves transaction statistics.
   * GET /api/transaction-service/external/v1/listStatistics
   */
  public async getTransactionStatistics(
    params: TransactionQueryParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionStatistics>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/listStatistics${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<TransactionStatistics>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Exports transactions as a CSV list.
   * GET /api/transaction-service/external/v1/csv-list
   */
  public async exportTransactionsCsv(
    params: TransactionQueryParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<string | Record<string, unknown>>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/csv-list${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<string | Record<string, unknown>>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Lists PayPlus banks.
   * GET /api/transaction-service/external/v1/bank-list-payplus
   */
  public async listPayPlusBanks(
    params: TransactionQueryParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<PayPlusBankItem[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/bank-list-payplus${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<PayPlusBankItem[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Fetches a transaction by its ID.
   * GET /api/transaction-service/external/v1/fetch/{id}
   */
  public async fetchTransaction(
    id: TransactionId,
    options: RequestOptions = {},
  ): Promise<ApiResponse<TransactionRecord>> {
    if (id === undefined || id === null || String(id) === "") {
      throw new Error(
        "Invalid parameter: 'id' is required to fetch a transaction.",
      );
    }

    const encodedId = encodeURIComponent(String(id).trim());
    const endpoint = `/api/transaction-service/external/v1/fetch/${encodedId}`;

    return this.client.request<ApiResponse<TransactionRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }
}

export default Transactions;
