import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type VirtualAccountId = string | number;

export interface ListVirtualAccountsParams {
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined | null;
}

export interface CreateVirtualAccountPayload {
  customerId?: string | number;
  accountName?: string;
  currency?: string;
  bankCode?: string;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface UpdateVirtualAccountPayload {
  accountName?: string;
  active?: boolean;
  isLive?: boolean;
  [key: string]: unknown;
}

export interface VirtualAccountRecord {
  id?: VirtualAccountId;
  accountNumber?: string;
  accountName?: string;
  bankName?: string;
  bankCode?: string;
  currency?: string;
  active?: boolean;
  isLive?: boolean;
  [key: string]: unknown;
}

export class VirtualAccounts {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a list of virtual accounts.
   * GET /api/transaction-service/external/v1/virtual-accounts
   */
  public async listVirtualAccounts(
    params: ListVirtualAccountsParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<VirtualAccountRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/transaction-service/external/v1/virtual-accounts${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<VirtualAccountRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Creates a virtual account.
   * POST /api/transaction-service/external/v1/virtual-accounts
   */
  public async createVirtualAccount(
    payload: CreateVirtualAccountPayload = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<VirtualAccountRecord>> {
    if (!payload || typeof payload !== "object") {
      throw new Error(
        "Invalid payload: payload object is required to create a virtual account.",
      );
    }

    return this.client.request<ApiResponse<VirtualAccountRecord>>(
      "POST",
      "/api/transaction-service/external/v1/virtual-accounts",
      payload,
      options,
    );
  }

  /**
   * Retrieves virtual account details by ID.
   * GET /api/transaction-service/external/v1/virtual-accounts/{id}
   */
  public async getVirtualAccount(
    id: VirtualAccountId,
    options: RequestOptions = {},
  ): Promise<ApiResponse<VirtualAccountRecord>> {
    if (id === undefined || id === null || String(id) === "") {
      throw new Error(
        "Invalid parameter: 'id' is required to retrieve a virtual account.",
      );
    }

    const encodedId = encodeURIComponent(String(id).trim());
    const endpoint = `/api/transaction-service/external/v1/virtual-accounts/${encodedId}`;

    return this.client.request<ApiResponse<VirtualAccountRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Updates a virtual account by ID.
   * PUT /api/transaction-service/external/v1/virtual-accounts/{id}
   */
  public async updateVirtualAccount(
    id: VirtualAccountId,
    payload: UpdateVirtualAccountPayload = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<VirtualAccountRecord>> {
    if (id === undefined || id === null || String(id) === "") {
      throw new Error(
        "Invalid parameter: 'id' is required to update a virtual account.",
      );
    }

    if (!payload || typeof payload !== "object") {
      throw new Error(
        "Invalid payload: payload object is required to update a virtual account.",
      );
    }

    const encodedId = encodeURIComponent(String(id).trim());
    const endpoint = `/api/transaction-service/external/v1/virtual-accounts/${encodedId}`;

    return this.client.request<ApiResponse<VirtualAccountRecord>>(
      "PUT",
      endpoint,
      payload,
      options,
    );
  }
}

export default VirtualAccounts;
