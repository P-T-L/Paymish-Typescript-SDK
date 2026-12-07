import HttpClient, { type RequestOptions } from "../client.js";
import type { ApiResponse } from "./auth.js";

export type UtilityEntityId = number | string;

export interface UtilityQueryParams {
  [key: string]: string | number | boolean | undefined | null;
}

export interface BillerGroupRecord {
  id?: UtilityEntityId;
  name?: string;
  slug?: string;
  [key: string]: unknown;
}

export interface BillerRecord {
  id?: UtilityEntityId;
  groupId?: UtilityEntityId;
  name?: string;
  slug?: string;
  [key: string]: unknown;
}

export interface UtilityPackageRecord {
  id?: UtilityEntityId;
  billerId?: UtilityEntityId;
  name?: string;
  slug?: string;
  amount?: number;
  [key: string]: unknown;
}

export interface UtilityCustomerLookupPayload {
  customerId?: string;
  billerId?: number | string;
  productName?: string;
  [key: string]: unknown;
}

export interface UtilityCustomerLookupResult {
  customerName?: string;
  customerId?: string;
  [key: string]: unknown;
}

export interface ProcessUtilityPaymentPayload {
  paymentReference?: string;
  customerId?: string;
  packageSlug?: string;
  channel?: string;
  amount?: number;
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  accountNumber?: string;
  [key: string]: unknown;
}

export interface UtilityPaymentRecord {
  id?: UtilityEntityId;
  paymentReference?: string;
  status?: string;
  amount?: number;
  [key: string]: unknown;
}

export interface UtilityPaymentLookupParams {
  paymentReference: string;
  [key: string]: string | number | boolean | undefined | null;
}

export class Utility {
  private readonly client: HttpClient;

  constructor(client: HttpClient) {
    this.client = client;
  }

  /**
   * Fetches biller groups.
   * GET /api/payment-service/external/v1/utility/biller-groups
   */
  public async fetchBillerGroups(
    params: UtilityQueryParams = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<BillerGroupRecord[]>> {
    const searchParams = new URLSearchParams();

    if (params !== null && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/payment-service/external/v1/utility/biller-groups${
      queryString ? `?${queryString}` : ""
    }`;

    return this.client.request<ApiResponse<BillerGroupRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Fetches billers by biller group ID.
   * GET /api/payment-service/external/v1/utility/billers/group/{groupId}
   */
  public async fetchBillersByGroupId(
    groupId: UtilityEntityId,
    options: RequestOptions = {},
  ): Promise<ApiResponse<BillerRecord[]>> {
    if (groupId === undefined || groupId === null || String(groupId) === "") {
      throw new Error(
        "Invalid parameter: 'groupId' is required to fetch billers by group ID.",
      );
    }

    const encodedGroupId = encodeURIComponent(String(groupId).trim());
    const endpoint = `/api/payment-service/external/v1/utility/billers/group/${encodedGroupId}`;

    return this.client.request<ApiResponse<BillerRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Fetches packages by biller ID.
   * GET /api/payment-service/external/v1/utility/packages/biller/{billerId}
   */
  public async fetchPackagesByBillerId(
    billerId: UtilityEntityId,
    options: RequestOptions = {},
  ): Promise<ApiResponse<UtilityPackageRecord[]>> {
    if (
      billerId === undefined ||
      billerId === null ||
      String(billerId) === ""
    ) {
      throw new Error(
        "Invalid parameter: 'billerId' is required to fetch packages by biller ID.",
      );
    }

    const encodedBillerId = encodeURIComponent(String(billerId).trim());
    const endpoint = `/api/payment-service/external/v1/utility/packages/biller/${encodedBillerId}`;

    return this.client.request<ApiResponse<UtilityPackageRecord[]>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }

  /**
   * Performs a customer lookup for utilities.
   * POST /api/payment-service/external/v1/utility/transactions/customer-lookup
   */
  public async customerLookup(
    payload: UtilityCustomerLookupPayload = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<UtilityCustomerLookupResult>> {
    if (!payload || typeof payload !== "object") {
      throw new Error(
        "Invalid payload: payload object is required for customer lookup.",
      );
    }

    return this.client.request<ApiResponse<UtilityCustomerLookupResult>>(
      "POST",
      "/api/payment-service/external/v1/utility/transactions/customer-lookup",
      payload,
      options,
    );
  }

  /**
   * Processes a utility payment.
   * POST /api/payment-service/external/v1/utility/transactions/process-payment
   */
  public async processPayment(
    payload: ProcessUtilityPaymentPayload = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<UtilityPaymentRecord>> {
    if (!payload || typeof payload !== "object") {
      throw new Error(
        "Invalid payload: payload object is required to process payment.",
      );
    }

    return this.client.request<ApiResponse<UtilityPaymentRecord>>(
      "POST",
      "/api/payment-service/external/v1/utility/transactions/process-payment",
      payload,
      options,
    );
  }

  /**
   * Performs a payment lookup for utilities.
   * GET /api/payment-service/external/v1/utility/transactions/payment-lookup
   */
  public async paymentLookup(
    params: UtilityPaymentLookupParams,
    options: RequestOptions = {},
  ): Promise<ApiResponse<UtilityPaymentRecord>> {
    if (!params || !params.paymentReference) {
      throw new Error(
        "Invalid parameters: 'paymentReference' is required to perform payment lookup.",
      );
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const endpoint = `/api/payment-service/external/v1/utility/transactions/payment-lookup?${searchParams.toString()}`;

    return this.client.request<ApiResponse<UtilityPaymentRecord>>(
      "GET",
      endpoint,
      null,
      options,
    );
  }
}

export default Utility;
