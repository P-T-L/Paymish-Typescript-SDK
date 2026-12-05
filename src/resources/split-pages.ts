import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type SplitPageId = number | string;

export type SplitPageIdentifierInput =
  | SplitPageId
  | {
      id?: SplitPageId;
      [key: string]: unknown;
    };

export interface SplitSubaccountConfig {
  share?: number;
  sub_account_id?: string;
  [key: string]: unknown;
}

export interface CreateSplitPagePayload {
  name: string;
  type: string;
  currency: string;
  integration: number;
  domain: string;
  active: boolean;
  bearer_type?: string;
  bearer_subaccount?: string;
  createdAt?: string;
  updatedAt?: string;
  is_dynamic?: boolean;
  subaccounts?: SplitSubaccountConfig[];
  id?: number;
  split_code?: string;
  [key: string]: unknown;
}

export interface GetAllSplitPagesParams {
  page: number;
  limit: number;
  sort: string;
  searchString?: string;
  status?: boolean;
  splitType?: string;
  category?: boolean;
  [key: string]: string | number | boolean | undefined | null;
}

export interface UpdateSplitPagePayload {
  id?: SplitPageId;
  name?: string;
  type?: string;
  currency?: string;
  integration?: number;
  domain?: string;
  active?: boolean;
  bearer_type?: string;
  bearer_subaccount?: string;
  is_dynamic?: boolean;
  subaccounts?: SplitSubaccountConfig[];
  split_code?: string;
  [key: string]: unknown;
}

export interface SplitSubaccountActionPayload {
  id?: SplitPageId;
  share: number;
  sub_account_id: string;
  [key: string]: unknown;
}

export interface SplitPageRecord {
  id?: SplitPageId;
  name?: string;
  type?: string;
  currency?: string;
  integration?: number;
  domain?: string;
  active?: boolean;
  bearer_type?: string;
  bearer_subaccount?: string;
  createdAt?: string;
  updatedAt?: string;
  is_dynamic?: boolean;
  subaccounts?: SplitSubaccountConfig[];
  split_code?: string;
  [key: string]: unknown;
}

export class SplitPages {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Creates a new split page.
   * POST /api/transaction-service/external/v1/split-page
   */
  public async createSplitPage(
    payload: CreateSplitPagePayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    if (
      !payload ||
      !payload.name ||
      !payload.type ||
      !payload.currency ||
      payload.integration === undefined ||
      payload.integration === null ||
      !payload.domain ||
      payload.active === undefined ||
      payload.active === null
    ) {
      throw new Error(
        "Invalid payload: 'name', 'type', 'currency', 'integration', 'domain', and 'active' are required.",
      );
    }

    const requestPayload: CreateSplitPagePayload = {
      name: payload.name,
      type: payload.type,
      currency: payload.currency,
      integration: payload.integration,
      domain: payload.domain,
      active: payload.active,
      ...(payload.bearer_type !== undefined && {
        bearer_type: payload.bearer_type,
      }),
      ...(payload.bearer_subaccount !== undefined && {
        bearer_subaccount: payload.bearer_subaccount,
      }),
      ...(payload.createdAt !== undefined && { createdAt: payload.createdAt }),
      ...(payload.updatedAt !== undefined && { updatedAt: payload.updatedAt }),
      ...(payload.is_dynamic !== undefined && {
        is_dynamic: payload.is_dynamic,
      }),
      ...(payload.subaccounts !== undefined && {
        subaccounts: payload.subaccounts,
      }),
      ...(payload.id !== undefined && { id: payload.id }),
      ...(payload.split_code !== undefined && {
        split_code: payload.split_code,
      }),
    };

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "POST",
      "/api/transaction-service/external/v1/split-page",
      requestPayload,
      options,
    );
  }

  /**
   * Retrieves a paginated list of all split pages with optional filters.
   * GET /api/transaction-service/external/v1/split-page/all
   */
  public async getAllSplitPages(
    params: GetAllSplitPagesParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord[]>> {
    if (
      !params ||
      params.page === undefined ||
      params.page === null ||
      params.limit === undefined ||
      params.limit === null ||
      params.sort === undefined ||
      params.sort === null ||
      params.sort === ""
    ) {
      throw new Error(
        "Invalid parameters: 'page', 'limit', and 'sort' are required to retrieve split pages.",
      );
    }

    const rawPage: unknown = params.page;
    const rawLimit: unknown = params.limit;

    const searchParams = new URLSearchParams({
      page: String(rawPage),
      limit: String(rawLimit),
      sort: String(params.sort),
    });

    if (
      params.searchString !== undefined &&
      params.searchString !== null &&
      params.searchString !== ""
    ) {
      searchParams.append("searchString", String(params.searchString));
    }
    if (params.status !== undefined && params.status !== null) {
      searchParams.append("status", String(params.status));
    }
    if (
      params.splitType !== undefined &&
      params.splitType !== null &&
      params.splitType !== ""
    ) {
      searchParams.append("splitType", String(params.splitType));
    }
    if (params.category !== undefined && params.category !== null) {
      searchParams.append("category", String(params.category));
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/all?${searchParams.toString()}`;

    return this.client.request<ApiResponse<SplitPageRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Retrieves a split page by its unique identifier.
   * GET /api/transaction-service/external/v1/split-page/{id}
   */
  public async getSplitPageById(
    identifier: SplitPageIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      splitPageId = identifier.id;
    } else {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to retrieve a split page.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Updates an existing split page by ID.
   * PUT /api/transaction-service/external/v1/split-page/{id}
   */
  public async updateSplitPage(
    identifier: SplitPageIdentifierInput | UpdateSplitPagePayload,
    payload?: UpdateSplitPagePayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;
    let requestPayload: UpdateSplitPagePayload | undefined = payload;
    const reqOptions = options;

    if (
      identifier !== null &&
      typeof identifier === "object" &&
      "id" in identifier &&
      identifier.id !== undefined
    ) {
      splitPageId = identifier.id as SplitPageId;
      if (payload === undefined) {
        requestPayload = identifier as UpdateSplitPagePayload;
      }
    } else if (
      typeof identifier === "number" ||
      typeof identifier === "string"
    ) {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to update a split page.",
      );
    }

    if (!requestPayload || typeof requestPayload !== "object") {
      throw new Error("Invalid payload: Update payload is required.");
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "PUT",
      endpoint,
      requestPayload,
      reqOptions,
    );
  }

  /**
   * Deletes a split page by its ID.
   * DELETE /api/transaction-service/external/v1/split-page/{id}
   */
  public async deleteSplitPage(
    identifier: SplitPageIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      splitPageId = identifier.id;
    } else {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to delete a split page.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "DELETE",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Adds a subaccount to an existing split page.
   * POST /api/transaction-service/external/v1/split-page/{id}/subaccount/add
   */
  public async addSubaccountToSplitPage(
    identifier: SplitPageIdentifierInput | SplitSubaccountActionPayload,
    payload?: SplitSubaccountActionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;
    let requestPayload: SplitSubaccountActionPayload | undefined = payload;
    const reqOptions = options;

    if (
      identifier !== null &&
      typeof identifier === "object" &&
      "id" in identifier &&
      identifier.id !== undefined
    ) {
      splitPageId = identifier.id as SplitPageId;
      if (payload === undefined) {
        requestPayload = identifier as SplitSubaccountActionPayload;
      }
    } else if (
      typeof identifier === "number" ||
      typeof identifier === "string"
    ) {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to add a subaccount to a split page.",
      );
    }

    if (
      !requestPayload ||
      requestPayload.share === undefined ||
      requestPayload.share === null ||
      !requestPayload.sub_account_id
    ) {
      throw new Error(
        "Invalid payload: 'share' and 'sub_account_id' are required.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}/subaccount/add`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "POST",
      endpoint,
      {
        share: requestPayload.share,
        sub_account_id: requestPayload.sub_account_id,
      },
      reqOptions,
    );
  }

  /**
   * Updates a subaccount in an existing split page.
   * PUT /api/transaction-service/external/v1/split-page/{id}/subaccount/update
   */
  public async updateSubaccountInSplitPage(
    identifier: SplitPageIdentifierInput | SplitSubaccountActionPayload,
    payload?: SplitSubaccountActionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;
    let requestPayload: SplitSubaccountActionPayload | undefined = payload;
    const reqOptions = options;

    if (
      identifier !== null &&
      typeof identifier === "object" &&
      "id" in identifier &&
      identifier.id !== undefined
    ) {
      splitPageId = identifier.id as SplitPageId;
      if (payload === undefined) {
        requestPayload = identifier as SplitSubaccountActionPayload;
      }
    } else if (
      typeof identifier === "number" ||
      typeof identifier === "string"
    ) {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to update a subaccount in a split page.",
      );
    }

    if (
      !requestPayload ||
      requestPayload.share === undefined ||
      requestPayload.share === null ||
      !requestPayload.sub_account_id
    ) {
      throw new Error(
        "Invalid payload: 'share' and 'sub_account_id' are required.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}/subaccount/update`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "PUT",
      endpoint,
      requestPayload,
      reqOptions,
    );
  }

  /**
   * Deletes or removes a subaccount from a split page.
   * DELETE /api/transaction-service/external/v1/split-page/{id}/subaccount/delete
   */
  public async deleteSubaccountFromSplitPage(
    identifier: SplitPageIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SplitPageRecord>> {
    let splitPageId: SplitPageId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      splitPageId = identifier.id;
    } else {
      splitPageId = identifier;
    }

    if (
      splitPageId === undefined ||
      splitPageId === null ||
      splitPageId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to delete a subaccount from a split page.",
      );
    }

    const endpoint = `/api/transaction-service/external/v1/split-page/${encodeURIComponent(
      String(splitPageId),
    )}/subaccount/delete`;

    return this.client.request<ApiResponse<SplitPageRecord>>(
      "DELETE",
      endpoint,
      null,
      options,
    );
  }
}

export default SplitPages;
