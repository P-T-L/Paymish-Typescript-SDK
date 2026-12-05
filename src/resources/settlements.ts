import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export interface ListSettlementsParams {
  page?: number;
  limit?: number;
  status?: string;
  from?: string;
  to?: string;
  [key: string]: string | number | undefined | null;
}

export type SettlementReferenceInput =
  | string
  | {
      reference?: string;
      [key: string]: unknown;
    };

export interface ListSettlementTransactionsParams {
  page?: number;
  limit?: number;
  [key: string]: string | number | undefined | null;
}

export interface SettlementRecord {
  id?: string | number;
  reference?: string;
  status?: string;
  amount?: number;
  settlementDate?: string;
  [key: string]: unknown;
}

export interface SettlementTransactionRecord {
  id?: string | number;
  reference?: string;
  settlementReference?: string;
  amount?: number;
  status?: string;
  [key: string]: unknown;
}

export class Settlements {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a list of settlements with optional filtering and pagination.
   * GET /api/transaction-service/external/v1/settlements
   */
  public async listSettlements(
    params: ListSettlementsParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<SettlementRecord[]>> {
    const queryParams =
      params !== null && typeof params === "object" ? params : {};

    const searchParams = new URLSearchParams();
    const rawPage = queryParams.page;
    if (rawPage !== undefined && rawPage !== null && String(rawPage) !== "") {
      searchParams.append("page", String(rawPage));
    }
    const rawLimit = queryParams.limit;
    if (
      rawLimit !== undefined &&
      rawLimit !== null &&
      String(rawLimit) !== ""
    ) {
      searchParams.append("limit", String(rawLimit));
    }
    if (
      queryParams.status !== undefined &&
      queryParams.status !== null &&
      queryParams.status !== ""
    ) {
      searchParams.append("status", String(queryParams.status));
    }
    if (
      queryParams.from !== undefined &&
      queryParams.from !== null &&
      queryParams.from !== ""
    ) {
      searchParams.append("from", String(queryParams.from));
    }
    if (
      queryParams.to !== undefined &&
      queryParams.to !== null &&
      queryParams.to !== ""
    ) {
      searchParams.append("to", String(queryParams.to));
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/settlements${queryString ? `?${queryString}` : ""}`;

    return this.client.request<ApiResponse<SettlementRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves a list of transactions associated with a specific settlement reference.
   * GET /api/transaction-service/external/v1/settlements/{reference}/transactions
   */
  public async listSettlementTransactions(
    reference: SettlementReferenceInput,
    params: ListSettlementTransactionsParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<SettlementTransactionRecord[]>> {
    let settlementRef: string | undefined;

    if (reference !== null && typeof reference === "object") {
      settlementRef = reference.reference;
    } else {
      settlementRef = reference;
    }

    if (
      settlementRef === undefined ||
      settlementRef === null ||
      settlementRef === ""
    ) {
      throw new Error(
        "Invalid parameter: 'reference' is required to list settlement transactions.",
      );
    }

    const queryParams =
      params !== null && typeof params === "object" ? params : {};

    const searchParams = new URLSearchParams();
    const rawPage = queryParams.page;
    if (rawPage !== undefined && rawPage !== null && String(rawPage) !== "") {
      searchParams.append("page", String(rawPage));
    }
    const rawLimit = queryParams.limit;
    if (
      rawLimit !== undefined &&
      rawLimit !== null &&
      String(rawLimit) !== ""
    ) {
      searchParams.append("limit", String(rawLimit));
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/settlements/${encodeURIComponent(
      String(settlementRef),
    )}/transactions${queryString ? `?${queryString}` : ""}`;

    return this.client.request<ApiResponse<SettlementTransactionRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }
}

export default Settlements;
