import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type SubaccountId = number | string;

export type SubaccountIdentifierInput =
  | SubaccountId
  | {
      id?: SubaccountId;
      [key: string]: unknown;
    };

export interface CreateSubaccountPayload {
  business_name: string;
  account_number: string;
  percentage_charge: number;
  currency: string;
  bank: number;
  account_name: string;
  [key: string]: unknown;
}

export interface GetAllSubaccountsParams {
  page: number;
  limit: number;
  sort: string;
  sortKey: string;
  searchString?: string;
  [key: string]: string | number | undefined | null;
}

export interface UpdateSubaccountPayload {
  id?: SubaccountId;
  business_name?: string;
  account_number?: string;
  percentage_charge?: number;
  currency?: string;
  bank?: number;
  account_name?: string;
  active?: boolean;
  migrate?: boolean;
  [key: string]: unknown;
}

export interface SubaccountRecord {
  id?: SubaccountId;
  subaccount_code?: string;
  business_name?: string;
  account_number?: string;
  percentage_charge?: number;
  currency?: string;
  bank?: number;
  account_name?: string;
  active?: boolean;
  migrate?: boolean;
  [key: string]: unknown;
}

export class Subaccounts {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Creates a new subaccount.
   * POST /api/transaction-service/external/v1/subaccounts/
   */
  public async createSubaccount(
    payload: CreateSubaccountPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubaccountRecord>> {
    if (
      !payload ||
      !payload.business_name ||
      !payload.account_number ||
      payload.percentage_charge === undefined ||
      payload.percentage_charge === null ||
      !payload.currency ||
      payload.bank === undefined ||
      payload.bank === null ||
      !payload.account_name
    ) {
      throw new Error(
        "Invalid payload: 'business_name', 'account_number', 'percentage_charge', 'currency', 'bank', and 'account_name' are required.",
      );
    }

    return this.client.request<ApiResponse<SubaccountRecord>>(
      "POST",
      "/api/transaction-service/external/v1/subaccounts/",
      payload,
      options,
    );
  }

  /**
   * Retrieves a paginated list of all subaccounts with required and optional filters.
   * GET /api/transaction-service/external/v1/subaccounts/all
   */
  public async getAllSubaccounts(
    params: GetAllSubaccountsParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubaccountRecord[]>> {
    if (
      !params ||
      params.page === undefined ||
      params.page === null ||
      params.limit === undefined ||
      params.limit === null ||
      params.sort === undefined ||
      params.sort === null ||
      params.sort === "" ||
      params.sortKey === undefined ||
      params.sortKey === null ||
      params.sortKey === ""
    ) {
      throw new Error(
        "Invalid parameters: 'page', 'limit', 'sort', and 'sortKey' are required to retrieve subaccounts.",
      );
    }

    const rawPage: unknown = params.page;
    const rawLimit: unknown = params.limit;

    const searchParams = new URLSearchParams({
      page: String(rawPage),
      limit: String(rawLimit),
      sort: String(params.sort),
      sortKey: String(params.sortKey),
    });

    if (
      params.searchString !== undefined &&
      params.searchString !== null &&
      params.searchString !== ""
    ) {
      searchParams.append("searchString", String(params.searchString));
    }

    const endpoint = `/api/transaction-service/external/v1/subaccounts/all?${searchParams.toString()}`;

    return this.client.request<ApiResponse<SubaccountRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves a subaccount by its unique identifier.
   * GET /api/transaction-service/external/v1/subaccounts/{id}
   */
  public async getSubaccountById(
    identifier: SubaccountIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubaccountRecord>> {
    let subaccountId: SubaccountId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      subaccountId = identifier.id;
    } else {
      subaccountId = identifier;
    }

    if (
      subaccountId === undefined ||
      subaccountId === null ||
      subaccountId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to retrieve a subaccount.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/subaccounts/${encodeURIComponent(
      String(subaccountId),
    )}`;

    return this.client.request<ApiResponse<SubaccountRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Updates an existing subaccount by ID.
   * PUT /api/transaction-service/external/v1/subaccounts/{id}
   */
  public async updateSubaccount(
    identifier: SubaccountIdentifierInput | UpdateSubaccountPayload,
    payload?: UpdateSubaccountPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubaccountRecord>> {
    let subaccountId: SubaccountId | undefined;
    let requestPayload: UpdateSubaccountPayload | undefined = payload;
    const reqOptions = options;

    if (
      identifier !== null &&
      typeof identifier === "object" &&
      "id" in identifier &&
      identifier.id !== undefined
    ) {
      subaccountId = identifier.id as SubaccountId;
      if (payload === undefined) {
        requestPayload = identifier as UpdateSubaccountPayload;
      }
    } else if (
      typeof identifier === "number" ||
      typeof identifier === "string"
    ) {
      subaccountId = identifier;
    }

    if (
      subaccountId === undefined ||
      subaccountId === null ||
      subaccountId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to update a subaccount.",
      );
    }

    if (!requestPayload || typeof requestPayload !== "object") {
      throw new Error("Invalid payload: Update payload is required.");
    }

    const endpoint = `/api/transaction-service/external/v1/subaccounts/${encodeURIComponent(
      String(subaccountId),
    )}`;

    return this.client.request<ApiResponse<SubaccountRecord>>(
      "PUT",
      endpoint,
      requestPayload,
      reqOptions,
    );
  }

  /**
   * Deletes a subaccount by its unique identifier.
   * DELETE /api/transaction-service/external/v1/subaccounts/{id}
   */
  public async deleteSubaccount(
    identifier: SubaccountIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubaccountRecord>> {
    let subaccountId: SubaccountId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      subaccountId = identifier.id;
    } else {
      subaccountId = identifier;
    }

    if (
      subaccountId === undefined ||
      subaccountId === null ||
      subaccountId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to delete a subaccount.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/subaccounts/${encodeURIComponent(
      String(subaccountId),
    )}`;

    return this.client.request<ApiResponse<SubaccountRecord>>(
      "DELETE",
      endpoint,
      null,
      options,
    );
  }
}

export default Subaccounts;
