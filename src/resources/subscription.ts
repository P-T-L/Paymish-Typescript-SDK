import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type SubscriptionId = number | string;

export type SubscriptionIdentifierInput =
  | SubscriptionId
  | {
      id?: SubscriptionId;
      [key: string]: unknown;
    };

export interface GetAllSubscriptionsParams {
  page?: number;
  limit?: number;
  name?: string;
  status?: string;
  amount?: number;
  expiry_start?: string;
  expiry_end?: string;
  sort?: string;
  order?: "asc" | "desc" | string;
  [key: string]: string | number | undefined | null;
}

export interface CreateSubscriptionPayload {
  planId: number | string;
  planName: string;
  customerId: string;
  amount: number;
  nextPaymentDate: string;
  startDate: string;
  subscriptionCode: string;
  paymentCount: number;
  interval: string;
  status: string;
  [key: string]: unknown;
}

export interface UpdateSubscriptionPayload {
  id?: SubscriptionId;
  planId?: number | string;
  planName?: string;
  customerId?: string;
  amount?: number;
  nextPaymentDate?: string;
  startDate?: string;
  subscriptionCode?: string;
  paymentCount?: number;
  interval?: string;
  status?: string;
  [key: string]: unknown;
}

export interface SubscriptionRecord {
  id?: SubscriptionId;
  planId?: number | string;
  planName?: string;
  customerId?: string;
  amount?: number;
  nextPaymentDate?: string;
  startDate?: string;
  subscriptionCode?: string;
  paymentCount?: number;
  interval?: string;
  status?: string;
  [key: string]: unknown;
}

export class Subscription {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Retrieves a paginated list of all subscriptions with optional query filters.
   * GET /api/payment-service/external/v1/subscription/all
   */
  public async getAllSubscriptions(
    params: GetAllSubscriptionsParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubscriptionRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/payment-service/external/v1/subscription/all${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<SubscriptionRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Creates a new subscription.
   * POST /api/payment-service/external/v1/subscription
   */
  public async createSubscription(
    payload: CreateSubscriptionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubscriptionRecord>> {
    if (
      !payload ||
      payload.planId === undefined ||
      payload.planId === null ||
      !payload.planName ||
      !payload.customerId ||
      payload.amount === undefined ||
      payload.amount === null ||
      !payload.nextPaymentDate ||
      !payload.startDate ||
      !payload.subscriptionCode ||
      payload.paymentCount === undefined ||
      payload.paymentCount === null ||
      !payload.interval ||
      !payload.status
    ) {
      throw new Error(
        "Invalid payload: 'planId', 'planName', 'customerId', 'amount', 'nextPaymentDate', 'startDate', 'subscriptionCode', 'paymentCount', 'interval', and 'status' are required.",
      );
    }

    return this.client.request<ApiResponse<SubscriptionRecord>>(
      "POST",
      "/api/payment-service/external/v1/subscription",
      payload,
      options,
    );
  }

  /**
   * Retrieves a subscription by its unique ID.
   * GET /api/payment-service/external/v1/subscription/{id}
   */
  public async getSubscriptionById(
    identifier: SubscriptionIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubscriptionRecord>> {
    let subscriptionId: SubscriptionId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      subscriptionId = identifier.id;
    } else {
      subscriptionId = identifier;
    }

    if (
      subscriptionId === undefined ||
      subscriptionId === null ||
      subscriptionId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to retrieve a subscription.",
      );
    }

    const endpoint = `/api/payment-service/external/v1/subscription/${encodeURIComponent(
      String(subscriptionId),
    )}`;

    return this.client.request<ApiResponse<SubscriptionRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Updates an existing subscription by ID.
   * PUT /api/payment-service/external/v1/subscription/{id}
   */
  public async updateSubscription(
    identifier: SubscriptionIdentifierInput | UpdateSubscriptionPayload,
    payload?: UpdateSubscriptionPayload,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubscriptionRecord>> {
    let subscriptionId: SubscriptionId | undefined;
    let requestPayload: UpdateSubscriptionPayload | undefined = payload;
    const reqOptions = options;

    if (
      identifier !== null &&
      typeof identifier === "object" &&
      "id" in identifier &&
      identifier.id !== undefined
    ) {
      subscriptionId = identifier.id as SubscriptionId;
      if (payload === undefined) {
        requestPayload = identifier as UpdateSubscriptionPayload;
      }
    } else if (
      typeof identifier === "number" ||
      typeof identifier === "string"
    ) {
      subscriptionId = identifier;
    }

    if (
      subscriptionId === undefined ||
      subscriptionId === null ||
      subscriptionId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to update a subscription.",
      );
    }

    if (!requestPayload || typeof requestPayload !== "object") {
      throw new Error("Invalid payload: Update payload is required.");
    }

    const endpoint = `/api/payment-service/external/v1/subscription/${encodeURIComponent(
      String(subscriptionId),
    )}`;

    return this.client.request<ApiResponse<SubscriptionRecord>>(
      "PUT",
      endpoint,
      requestPayload,
      reqOptions,
    );
  }

  /**
   * Deletes a subscription by its unique ID.
   * DELETE /api/payment-service/external/v1/subscription/{id}
   */
  public async deleteSubscription(
    identifier: SubscriptionIdentifierInput,
    options: RequestOptions = {},
  ): Promise<ApiResponse<SubscriptionRecord>> {
    let subscriptionId: SubscriptionId | undefined;

    if (identifier !== null && typeof identifier === "object") {
      subscriptionId = identifier.id;
    } else {
      subscriptionId = identifier;
    }

    if (
      subscriptionId === undefined ||
      subscriptionId === null ||
      subscriptionId === ""
    ) {
      throw new Error(
        "Invalid parameter: 'id' is required to delete a subscription.",
      );
    }

    const endpoint = `/api/payment-service/external/v1/subscription/${encodeURIComponent(
      String(subscriptionId),
    )}`;

    return this.client.request<ApiResponse<SubscriptionRecord>>(
      "DELETE",
      endpoint,
      null,
      options,
    );
  }
}

export default Subscription;
