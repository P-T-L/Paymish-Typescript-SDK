# Paymish TypeScript SDK

The official TypeScript SDK for integrating with the **Paymish API**. Built with **zero runtime dependencies** using native `fetch`, strict TypeScript types, and dual ESM/CommonJS output via `tsup`.

**Official Developer API docs:** https://docs.paymish.com/

**Official Swagger API docs:** https://api.paymish.com/api/user-service/external/v1/docs/

---

## Features

- **Zero Runtime Dependencies:** Built entirely on Node.js native `fetch` and node:crypto (randomUUID).
- **Strict TypeScript & Auto-Generated Declarations:** Written in TypeScript with full request/response interfaces and automatic declaration file generation during build.
- **Dual ESM & CommonJS Build:** Bundled with `tsup` so consumers can use `import` or `require` seamlessly.
- **Resilient HTTP Engine:** Automatic retries with exponential backoff for transient `5xx` responses and network timeouts.
- **Automatic Idempotency:** Generates unique `Idempotency-Key` headers for state-changing requests (`POST`, `PUT`, `PATCH`) unless explicitly provided.
- **Data Sanitization:** Automatically redacts sensitive fields (such as API keys, tokens, passwords, and authorization values) on `PaymishError.requestData`.

---

## Installation

Install via `npm`:

```bash
npm install paymish-typescript-sdk
```

> **Requirement:** Node.js `>= 18.0.0` is required for native `fetch` and `AbortSignal.timeout` support.

---

## Quick Start

```javascript
import Paymish, { PaymishError } from "paymish-typescript-sdk";

const paymish = new Paymish({
  baseUrl: "https://api.paymish.com", // Optional (default: "https://api.paymish.com")
  timeout: 10000, // Optional request timeout in ms (default: 10000)
});

async function main(): Promise<void> {
  try {
    // 1. Generate Auth Token
    const authResponse = await paymish.auth.generateToken({
      public_key: "pk_test_123456789",
      secret_key: "sk_test_987654321",
    });

    console.log("Token Generated:", authResponse.data);

    // 2. Fetch Supported Banks
    const banksResponse = await paymish.banks.list({
      headers: {
        Authorization: `Bearer ${authResponse.data?.token ?? ""}`,
      },
    });

    console.log("Supported Banks:", banksResponse.data);
  } catch (error) {
    if (error instanceof PaymishError) {
      console.error(`Paymish Error [${error.statusCode}]:`, error.message);
      console.error("Validation Errors:", error.errors);
      console.error("Sanitized Request Payload:", error.requestData);
    } else {
      console.error("Unexpected Error:", error);
    }
  }
}

void main();
```

---

## Client Configuration

Pass an optional `HttpClientOptions` object when instantiating `Paymish` to customize HTTP execution behavior:

```javascript
import Paymish, { type HttpClientOptions } from "paymish-typescript-sdk";

const options: HttpClientOptions = {
  baseUrl: "https://api.paymish.com",
  timeout: 10000, // Request timeout in milliseconds (default: 10000)
  maxRetries: 3, // Max retry attempts for 5xx errors and timeouts (default: 3)
  retryDelayMs: 500, // Initial base delay for exponential backoff in ms (default: 500)
};

const paymish = new Paymish(options);
```

### Options

| Property       | Type     | Default                     | Description                                                                                            |
| :------------- | :------- | :-------------------------- | :----------------------------------------------------------------------------------------------------- |
| `baseUrl`      | `string` | `"https://api.paymish.com"` | Base API endpoint. Enforces `http:` or `https:` protocol and normalizes trailing slashes.              |
| `timeout`      | `number` | `10000`                     | Request timeout duration in milliseconds.                                                              |
| `maxRetries`   | `number` | `3`                         | Maximum retry attempts for retryable `5xx` responses and network timeouts.                             |
| `retryDelayMs` | `number` | `500`                       | Base delay in milliseconds used for exponential backoff calculations (`retryDelayMs * 2^(attempt-1)`). |

---

## API Reference

### Auth Resource (`paymish.auth`)

#### `generateToken(credentials, options?)`

Generates an authentication token using public and secret keys.

- **Endpoint:** `POST /api/user-service/external/v1/generate-token`
- `credentials: AuthCredentials` **(Required)**
  - `public_key: string` — Your Paymish public key.
  - `secret_key string` — Your Paymish secret key.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<GenerateTokenData>>`

```javascript
import type { AuthCredentials } from "paymish-typescript-sdk";

const credentials: AuthCredentials = {
  public_key: "pk_test_...",
  secret_key: "sk_test_...",
};

const tokenResponse = await paymish.auth.generateToken(credentials, {
  idempotencyKey: "custom_idempotency_key_123",
  customTimeout: 5000,
});
```

### Banks Resource (`paymish.banks`)

#### `list(options?)`

Retrieves the list of banks supported by Paymish.

- **Endpoint:** `GET /api/transaction-service/external/v1/bank`
- `options?: RequestOptions` **(Optional)** — Custom headers (such as `Authorization`), `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BankItem[]>>`

```javascript
const banks = await paymish.banks.list({
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `resolveAccount(params, options?)`

Confirms that an account number exists at a bank and returns the resolved account details.

- **Endpoint:** `GET /api/transaction-service/external/v1/bank/resolve`
- `params: ResolvedAccountParams` **(Required)**
  - `account_number: string` — The 10-digit (NUBAN) account number.
  - `bank_code: string` — The bank code returned by `banks.list()`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ResolvedAccountData>>`

```javascript
import type { ResolveAccountParams } from "paymish-typescript-sdk";

const params: ResolveAccountParams = {
  account_number: "0123456789",
  bank_code: "058",
};

const resolved = await paymish.banks.resolveAccount(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Business Resource (`paymish.business`)

#### `changeMode(payload, options?)`

Changes the mode (live or not live) of the business.

- **Endpoint:** `POST /api/user-service/external/v1/change-business-mode`
- `payload: ChangeBusinessModeInput` **(`{isLive: boolean } | boolean`, Required)** — Pass `{ isLive: true }` or `true` for live mode and `{isLive: false}` or `false` for non-live mode.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BusinessProfile>>`

```javascript
await paymish.business.changeMode(
  { isLive: false },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getDetails(options?)`

Retrieves full details for the authenticated business profile.

- **Endpoint:** `GET /api/user-service/external/v1/get-business-detail`
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BusinessProfile>>`

```javascript
await paymish.business.getDetails({
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createBusiness(payload, options?)`

Adds a new business profile.

- **Endpoint:** `POST /api/user-service/external/v1/add-new-business`
- `payload: CreateBusinessPayload` **(Required)**
  - `countryId: number` — The country identifier.
  - `businessName: string` — The name of the business.
  - `businessCategory: number` — The business category identifier.
  - `businessDescription?: string` — Optional business description.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BusinessProfile>>`

```javascript
import type { CreateBusinessPayload } from "paymish-typescript-sdk";

const payload: CreateBusinessPayload = {
  countryId: 1,
  businessName: "Paymish Merchant Ltd",
  businessCategory: 4,
  businessDescription: "Digital commerce operations",
};

const created = await paymish.business.createBusiness(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listBusinesses(options?)`

Retrieves the list of businesses associated with the account.

- **Endpoint:** `GET /api/user-service/external/v1/business-list`
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BusinessProfile[]>>`

```javascript
const businesses = await paymish.business.listBusinesses({
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Customer Resource (paymish.customer)

#### `createCustomer(payload, options?)`

Creates a new customer record.

- **Endpoint:** `POST /api/customer-service/external/v1/create`
- `payload: CreateCustomerPayload` **(Required)**
  - `email: string` — Customer's email address.
  - `firstName: string` — Customer's first name.
  - `lastName: string` — Customer's last name.
  - `phoneNumber: string` — Customer's phone number.
  - `countryId: number` — Customer's country identifier.
  - `dialingCodeId?: number` — Optional dialing code identifier.
  - `businessId?: number` — Optional associated business identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<CustomerRecord>>`

```javascript
import type { CreateCustomerPayload } from "paymish-typescript-sdk";

const payload: CreateCustomerPayload = {
  email: "customer@example.com",
  firstName: "Ada",
  lastName: "Okafor",
  phoneNumber: "08012345678",
  countryId: 1,
  dialingCodeId: 1,
  businessId: 10,
};

const created = await paymish.customer.createCustomer(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateCustomer(payload, options?)`

Updates an existing customer record.

- **Endpoint:** `PUT /api/customer-service/external/v1/customer-update`
- `payload: UpdateCustomerPayload` **(Required)**
  - `customerReference: string` — Reference identifier for the customer.
  - `firstName?: string` — Updated first name.
  - `lastName?: string` — Updated last name.
  - `phoneNumber?: string` — Updated phone number.
  - `dialingCodeId?: number` — Updated dialing code identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<CustomerRecord>>`

```javascript
import type { UpdateCustomerPayload } from "paymish-typescript-sdk";

const updatePayload: UpdateCustomerPayload = {
  customerReference: "CUS_123456",
  firstName: "Adaeze",
};

const updated = await paymish.customer.updateCustomer(updatePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listCustomers(params?, options?)`

Retrieves a paginated list of customers (defaults to `page: 1` and `limit: 10`).

- **Endpoint:** `GET /api/customer-service/external/v1/list`
- `params?: ListCustomersParams` **(Optional)** — Query parameters such as `page`, `limit`, and `search`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<CustomerRecord[]>>`

```javascript
const customers = await paymish.customer.listCustomers(
  { page: 1, limit: 15, search: "Ada" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `blacklistCustomer(payload, options?)`

Blacklists or whitelists a customer.

- **Endpoint:** `PUT /api/customer-service/external/v1/black-listed`
- `payload: BlacklistCustomerPayload` **(Required)**
  - `customerReference: string` — Reference identifier for the customer.
  - `isBlackListed: boolean` — Pass `true` to blacklist or `false` to whitelist.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<CustomerRecord>>`

```javascript
await paymish.customer.blacklistCustomer(
  {
    customerReference: "CUST_12345",
    isBlackListed: true,
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getCustomerById(customerId, options?)`

Retrieves customer details by integer ID (or an object containing `customerId`, `id`, or `customerReference`).

- **Endpoint:** `GET /api/customer-service/external/v1/get-customer-by-id`
- `identifier: CustomerIdentifierInput` **(Required)** — Integer customer ID or an identifier object.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<CustomerRecord>>`

```javascript
const customer = await paymish.customer.getCustomerById(101, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### TransactionCustomer Resource (paymish.transactionCustomer)

#### `listCustomers(params?, options?)`

Retrieves a paginated list of transaction customers.

- **Endpoint:** `GET /api/transaction-service/external/v1/customers`
- `params?: ListTransactionCustomersParams` **(Optional)** — Query parameters such as `page`, `limit`, and `search`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionCustomerRecord[]>>`

```javascript
const customers = await paymish.transactionCustomer.listCustomers(
  { page: 1, limit: 10, search: "Ada" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `createCustomer(payload, options?)`

Creates a new customer record in the transaction service.

- **Endpoint:** `POST /api/transaction-service/external/v1/customers`
- `payload: CreateTransactionCustomerPayload` **(Required)** — Customer creation payload object.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionCustomerRecord>>`

```javascript
import type { CreateTransactionCustomerPayload } from "paymish-typescript-sdk";

const payload: CreateTransactionCustomerPayload = {
  email: "customer@example.com",
  firstName: "Ada",
  lastName: "Okafor",
  phoneNumber: "08012345678",
};

const created = await paymish.transactionCustomer.createCustomer(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getCustomerById(identifier, options?)`

Retrieves transaction customer details by ID or an object containing `id` or `customerId`.

- **Endpoint:** `GET /api/transaction-service/external/v1/customers/{id}`
- `identifier: TransactionCustomerIdentifierInput` **(Required)** — Customer ID (`string | number`) or an object containing `id` or `customerId`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionCustomerRecord>>`

```javascript
const customer = await paymish.transactionCustomer.getCustomerById("cust_123", {
  headers: { Authorization: "Bearer YOUR_SECRET_KEY" },
});
```

#### `updateCustomer(identifier, payload, options?)`

Updates an existing transaction customer by ID or an object containing `id` or `customerId`.

- **Endpoint:** `PUT /api/transaction-service/external/v1/customers/{id}`
- `identifier: TransactionCustomerIdentifierInput` **(Required)** — Customer ID (`string | number`) or an object containing `id` or `customerId`.
- `payload: UpdateTransactionCustomerPayload` **(Required)** — Updated customer fields.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionCustomerRecord>>`

```javascript
import type { UpdateTransactionCustomerPayload } from "paymish-typescript-sdk";

const updatePayload: UpdateTransactionCustomerPayload = {
  phoneNumber: "08098765432",
};

const updated = await paymish.transactionCustomer.updateCustomer(
  "cust_123",
  updatePayload,
  { headers: { Authorization: "Bearer YOUR_TOKEN" } }
);
```

### DedicatedVirtualAccount Resource (`paymish.dedicatedVirtualAccount`)

#### `createAccount(payload, options?)`

Creates a new dedicated virtual account.

- **Endpoint:** `POST /api/transaction-service/external/v1/dedicated-virtual-accounts`
- `payload: CreateDedicatedAccountPayload` **(Required)** — Account creation payload object.
- `options (Object, Optional)` — Custom per-request options.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord>>`

```javascript
import type { CreateDedicatedAccountPayload } from "paymish-typescript-sdk";

const payload: CreateDedicatedAccountPayload = {
  customerId: 42,
  preferred_bank: "wema-bank",
};

const created = await paymish.dedicatedVirtualAccount.createAccount(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listAccounts(params?, options?)`

Retrieves a paginated list of dedicated virtual accounts (defaults to `page: 1` and `limit: 10`).

- **Endpoint:** `GET /api/transaction-service/external/v1/dedicated-virtual-accounts`
- `params?: ListDedicatedAccountsParams` **(Optional)** — Query parameters such as `page`, `limit`, and `search`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord[]>>`

```javascript
const accounts = await paymish.dedicatedVirtualAccount.listAccounts(
  { page: 1, limit: 10 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getAccountByCustomerId(identifier, options?)`

Retrieves a dedicated virtual account by customer ID or an object containing `customerId` or `id`.

- **Endpoint:** `GET /api/transaction-service/external/v1/dedicated-virtual-accounts/{customerId}`
- `identifier: DedicatedAccountIdentifierInput` **(Required)** — Customer ID (`string | number`) or an object containing `customerId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord>>`

```javascript
const account = await paymish.dedicatedVirtualAccount.getAccountByCustomerId(
  42,
  {
    headers: { Authorization: "Bearer YOUR_TOKEN" },
  },
);
```

#### `updateAccountByCustomerId(identifier, payload, options?)`

Updates a dedicated virtual account by customer ID or an object containing `customerId` or `id`.

- **Endpoint:** `PUT /api/transaction-service/external/v1/dedicated-virtual-accounts/{customerId}`
- `identifier: DedicatedAccountIdentifierInput` **(Required)** — Customer ID (`string | number`) or an object containing `customerId` or `id`.
- `payload: UpdateDedicatedAccountPayload` **(Required)** — Updated account payload object.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord>>`

```javascript
import type { UpdateDedicatedAccountPayload } from "paymish-typescript-sdk";

const updatePayload: UpdateDedicatedAccountPayload = {
  active: false,
};

const updated = await paymish.dedicatedVirtualAccount.updateAccountByCustomerId(
  42,
  updatePayload,
  { headers: { Authorization: "Bearer YOUR_TOKEN" } }
);
```

#### `requeryAccount(params, options?)`

Requeries the status of a dedicated virtual account.

- **Endpoint:** `GET /api/transaction-service/external/v1/dedicated-virtual-accounts/requery`
- `params: RequeryDedicatedAccountParams` **(Required)**
  - `account_number: string` — The account number to requery.
  - `provider_slug: string` — The bank provider slug (e.g., `gtb`, `zenith`, `wema-bank`).
  - `date?: string` — Optional date filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord>>`

```javascript
import type { RequeryDedicatedAccountParams } from "paymish-typescript-sdk";

const params: RequeryDedicatedAccountParams = {
  account_number: "0123456789",
  provider_slug: "wema-bank",
  date: "2026-11-20",
};

const requeryResult = await paymish.dedicatedVirtualAccount.requeryAccount(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `assignAccount(payload, options?)`

Assigns a dedicated virtual account.

- **Endpoint:** `POST /api/transaction-service/external/v1/dedicated-virtual-accounts/assign`
- `payload: AssignDedicatedAccountPayload` **(Required)**
  - `first_name: string` — Customer first name.
  - `last_name: string` — Customer last name.
  - `email: string` — Customer email address.
  - `phone: string` — Customer phone number.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DedicatedVirtualAccountRecord>>`

```javascript
import type { AssignDedicatedAccountPayload } from "paymish-typescript-sdk";

const assignPayload: AssignDedicatedAccountPayload = {
  first_name: "Ada",
  last_name: "Okafor",
  email: "ada@example.com",
  phone: "08012345678",
};

const assigned = await paymish.dedicatedVirtualAccount.assignAccount(assignPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Dispute Resource (paymish.dispute)

#### `createDispute(payload, options?)`

Creates a dispute by uploading evidence or submitting dispute details (automatically converts plain objects into `FormData`).

- **Endpoint:** `POST /api/dispute-service/external/v1/create-dispute`
- `payload: CreateDisputeInput` **(`FormData | CreateDisputeObjectPayload`, Required)**
  - `transactionRef: string` — Transaction reference for the dispute.
  - `disputeReason: string` — Reason for raising the dispute.
  - `disputeDescription: string` — Detailed description of the dispute.
  - `image?: DisputeEvidenceFile` — Optional evidence file (`Blob`, `File`, stream, or other supported upload value).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DisputeRecord>>`

```javascript
import type { CreateDisputeObjectPayload } from "paymish-typescript-sdk";

const payload: CreateDisputeObjectPayload = {
  transactionRef: "TXN_REF_12345",
  disputeReason: "duplicate_charge",
  disputeDescription: "Customer was debited twice for the same order.",
};

const created = await paymish.dispute.createDispute(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listDisputes(params?, options?)`

Retrieves a paginated list of disputes (defaults to `limit: 10` and `page: 1`).

- **Endpoint:** `GET /api/dispute-service/external/v1/list`
- `params?: ListDisputesParams` **(Optional)** — Query parameters such as `limit`, `page`, and `search`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DisputeRecord[]>>`

```javascript
const disputes = await paymish.dispute.listDisputes(
  { page: 1, limit: 10, search: "TXN_REF_12345" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getDisputeDetails(transactionRef, options?)`

Retrieves dispute details by transaction reference string or an object containing `transactionRef` or `reference`.

- **Endpoint:** `GET /api/dispute-service/external/v1/dispute-details`
- `transactionRef: DisputeReferenceInput` **(Required)** — Transaction reference string or reference object.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DisputeRecord>>`

```javascript
const dispute = await paymish.dispute.getDisputeDetails("TXN_REF_12345", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateDispute(payload, options?)`

Updates an existing dispute record.

- **Endpoint:** `PUT /api/dispute-service/external/v1/update-dispute`
- `payload: UpdateDisputePayload` **(Required)**
  - `tnxRef: string` — Transaction reference for the dispute.
  - `reason: string` — Reason for the update.
  - `status: string` — Updated dispute status.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DisputeRecord>>`

```javascript
import type { UpdateDisputePayload } from "paymish-typescript-sdk";

const updatePayload: UpdateDisputePayload = {
  tnxRef: "TXN_REF_12345",
  reason: "Submitted additional proof of delivery",
  status: "in_review",
};

const updated = await paymish.dispute.updateDispute(updatePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### TransactionDisputes Resource (`paymish.transactionDisputes`)

#### `listDisputes(options?)`

Retrieves the list of transaction-level disputes.

- **Endpoint:** `GET /api/transaction-service/external/v1/disputes`
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionDisputeRecord[]>>`

```javascript
const disputes = await paymish.transactionDisputes.listDisputes({
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createDispute(payload?, options?)`

Creates a new transaction-level dispute.

- **Endpoint:** `POST /api/transaction-service/external/v1/disputes`
- `payload?: CreateTransactionDisputePayload` **(Optional)** — Dispute creation payload object (defaults to `{}`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionDisputeRecord>>`

```javascript
import type { CreateTransactionDisputePayload } from "paymish-typescript-sdk";

const payload: CreateTransactionDisputePayload = {
  transactionRef: "TXN_REF_12345",
  reason: "Customer claims goods not delivered",
};

const created = await paymish.transactionDisputes.createDispute(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getDisputeById(disputeId, options?)`

Retrieves a transaction-level dispute by its ID or an object containing `disputeId` or `id`.

- **Endpoint:** `GET /api/transaction-service/external/v1/disputes/{id}`
- `disputeId: TransactionDisputeIdentifierInput` **(Required)** — Dispute ID (`string | number`) or an object containing `disputeId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionDisputeRecord>>`

```javascript
const dispute = await paymish.transactionDisputes.getDisputeById(101, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateDispute(disputeId, payload, options?)`

Updates an existing transaction-level dispute by its ID or an object containing `disputeId` or `id`.

- **Endpoint:** `PUT /api/transaction-service/external/v1/disputes/{id}`
- `disputeId: TransactionDisputeIdentifierInput` **(Required)** — Dispute ID (`string | number`) or an object containing `disputeId` or `id`.
- `payload: UpdateTransactionDisputePayload` **(Required)** — Updated dispute fields.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionDisputeRecord>>`

```javascript
import type { UpdateTransactionDisputePayload } from "paymish-typescript-sdk";

const updatePayload: UpdateTransactionDisputePayload = {
  status: "resolved",
  reason: "Refund issued to customer",
};

const updated = await paymish.transactionDisputes.updateDispute(
  101,
  updatePayload,
  { headers: { Authorization: "Bearer YOUR_TOKEN" } }
);
```

### InitializeCheckout Resource (`paymish.initializeCheckout`)

#### `initializeTransaction(payload, options?)`

Initializes a payment transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-initialize`
- `payload: InitializeTransactionPayload` **(Required)**
  - `email: string` — Customer's email address.
  - `amount: CheckoutAmount` (`string | number`) — Amount in currency subunits (e.g., kobo or cents).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<InitializedCheckoutData>>`

```javascript
import type { InitializeTransactionPayload } from "paymish-typescript-sdk";

const payload: InitializeTransactionPayload = {
  email: "customer@example.com",
  amount: 500000,
};

const initialized = await paymish.initializeCheckout.initializeTransaction(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `initializeDva(payload, options?)`

Initializes a transaction with a Dynamic Virtual Account (DVA).

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-initialize/dva`
- `payload: InitializeDvaPayload` **(Required)**
  - `email: string` — Customer's email address.
  - `amount: CheckoutAmount` (`string | number`) — Amount in currency subunits (e.g., kobo or cents).
  - `reference?: string` — Optional unique transaction reference.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<InitializedCheckoutData>>`

```javascript
import type { InitializeDvaPayload } from "paymish-typescript-sdk";

const dvaPayload: InitializeDvaPayload = {
  email: "customer@example.com",
  amount: 250000,
  reference: "TXN_DVA_001",
};

const dvaSession = await paymish.initializeCheckout.initializeDva(dvaPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Invoices Resource (`paymish.invoices`)

#### `createInvoice(payload, options?)`

Creates a new invoice.

- **Endpoint:** `POST /api/payment-service/external/v1/invoices`
- `payload: CreateInvoicePayload` **(Required)**
  - `customerEmail: string` — Customer's email address.
  - `amount: number` — Invoice amount.
  - `note?: string` — Optional invoice note.
  - `sendImmediately?: boolean` — Defaults to `true`. When `false`, the invoice is created as a draft and not emailed.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<InvoiceRecord>>`

```javascript
import type { CreateInvoicePayload } from "paymish-typescript-sdk";

const payload: CreateInvoicePayload = {
  customerEmail: "billing@example.com",
  amount: 50000,
  note: "Monthly retainer invoice",
  sendImmediately: true,
};

const created = await paymish.invoices.createInvoice(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listInvoices(params?, options?)`

Retrieves a paginated list of invoices with optional filters.

- **Endpoint:** `GET /api/payment-service/external/v1/invoices`
- `params?: ListInvoicesParams` **(Optional)** — Query parameters including `status`, `startDate`, `endDate`, `search`, `page`, and `limit`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<InvoiceRecord[]>>`

```javascript
const invoices = await paymish.invoices.listInvoices(
  { status: "paid", page: 1, limit: 10 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getInvoiceById(invoiceId, options?)`

Retrieves a single invoice by its ID or an object containing invoiceId or id.

- **Endpoint:** `GET /api/payment-service/external/v1/invoices/{id}`
- `invoiceId: InvoiceIdentifierInput` **(Required)** — Invoice ID (`string | number`) or an object containing `invoiceId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<InvoiceRecord>>`

```javascript
const invoice = await paymish.invoices.getInvoiceById(75, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### PaymentPages Resource (`paymish.paymentPages`)

#### `checkCustomLinkExists(payload, options?)`

Checks if a custom payment page slug/link already exists.

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/custom-link-check-exist`
- `payload: CheckCustomLinkExistsPayload` **(Required)**
  - `customLink: string` — Custom link identifier to check.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<Record<string, unknown>>>`

```javascript
import type { CheckCustomLinkExistsPayload } from "paymish-typescript-sdk";

const payload: CheckCustomLinkExistsPayload = {
  customLink: "monthly-tuition",
};

const linkCheck = await paymish.paymentPages.checkCustomLinkExists(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createPaymentPage(payload, options?)`

Creates a new payment page from a `FormData` instance or plain object (automatically converts plain objects to `FormData` and appends array values as `${key}[]`).

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/create-pages`
- `payload: CreatePaymentPageInput` **(`FormData | CreatePaymentPageObjectPayload`, Required)**
  - `businessId: number` — Target business identifier.
  - `pageName: string` — Name of the payment page.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
import type { CreatePaymentPageObjectPayload } from "paymish-typescript-sdk";

const payload: CreatePaymentPageObjectPayload = {
  businessId: 10,
  pageName: "Event Registration",
};

const created = await paymish.paymentPages.createPaymentPage(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getPaymentPages(params?, options?)`

Retrieves a paginated list of payment pages with optional `filter` and `sort` parameters.

**Endpoint:** `GET /api/payment-service/external/v1/payment-pages/get-pages`

- `params?: GetPaymentPagesParams` **(Optional)** — Query parameters including `status`, `searchPageText`, `startDate`, `endDate`, `page`, `limit`, and `sort`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord[]>>`

```javascript
const pages = await paymish.paymentPages.getPaymentPages(
  { status: "Published", page: 1, limit: 10, sort: "DESC" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getPageDetails(identifier, options?)`

Retrieves details for a specific payment page by ID or an object containing `pageId` or `id`.

- **Endpoint:** `GET /api/payment-service/external/v1/payment-pages/get-page-details`
- `params: PaymentPageDetailsInput` **(Required)** — Payment page ID (`number | string`) or an object containing `pageId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
const pageDetails = await paymish.paymentPages.getPageDetails(
  { pageId: 15 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `updatePaymentPage(payload, options?)`

Updates an existing payment page using a `FormData` instance or plain object containing `pageId` or `id`.

**Endpoint:** `PUT /api/payment-service/external/v1/payment-pages/update-page-details`

- `payload: UpdatePaymentPageInput` **(`FormData | UpdatePaymentPageObjectPayload`, Required)**
  - `pageId?: PaymentPageId` — Payment page identifier (`number | string`).
  - `pageName?: string` — Updated payment page name.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
import type { UpdatePaymentPageObjectPayload } from "paymish-typescript-sdk";

const updatePayload: UpdatePaymentPageObjectPayload = {
  pageId: 15,
  pageName: "Updated Event Registration",
};

const updated = await paymish.paymentPages.updatePaymentPage(updatePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updatePageStatus(payload, options?)`

Updates the publication status of a payment page.

- **Endpoint:** `PUT /api/payment-service/external/v1/payment-pages/update-page-status`
- `payload: UpdatePageStatusPayload (Required)`
  - `pageId: PaymentPageId` (`number | string`) — Payment page identifier.
  - `status: string` — Target status (e.g., `"Published"`, `"Unpublished"`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
await paymish.paymentPages.updatePageStatus(
  { pageId: 15, status: "Published" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deletePage(payload, options?)`

Marks a payment page as deleted or updates its deletion flag.

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/delete-page`
- `payload: DeletePagePayload` **(Required)**
  - `pageId: PaymentPageId` (`number | string`) — Payment page identifier.
  - `isDeleted: boolean` — Deletion flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
await paymish.paymentPages.deletePage(
  { pageId: 15, isDeleted: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getAssociatedProducts(identifier, options?)`

Retrieves products associated with a payment page, with optional product search filtering.

- **Endpoint:** `GET /api/payment-service/external/v1/payment-pages/payment-page-get-product`
- `params: GetAssociatedProductsInput` **(Required)** — Payment page ID (`number | string`) or an object containing `pageId` or `id` and optional `searchProduct`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord[]>>`

```javascript
const products = await paymish.paymentPages.getAssociatedProducts(
  { pageId: 15, searchProduct: "Ticket" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `addProductToPaymentPage(payload, options?)`

Associates one or more products with a payment page (normalizes `productIds` arrays into comma-separated strings).

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/payment-page-add-product`
- `payload: AddProductToPaymentPagePayload` **(Required)**
  - `pageId?: PaymentPageId` — Payment page identifier.
  - `productIds: string | Array<number | string>` — Product IDs as a comma-separated string or array.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
import type { AddProductToPaymentPagePayload } from "paymish-typescript-sdk";

const productPayload: AddProductToPaymentPagePayload = {
  pageId: 15,
  productIds: [101, 102],
};

const added = await paymish.paymentPages.addProductToPaymentPage(productPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `deleteProductFromPaymentPage(payload, options?)`

Removes a product association from a payment page.

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/payment-page-delete-product`
- `payload: DeleteProductFromPaymentPageInput` **(Required)** — Payment page product ID (`number | string`) or an object containing `paymentPageProductId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
const deletedProduct = await paymish.paymentPages.deleteProductFromPaymentPage(
  { paymentPageProductId: 501 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `initiateCheckoutDynamicVirtualAccount(payload, options?)`

Initiates a dynamic virtual account for a payment page checkout session.

- **Endpoint:** `POST /api/payment-service/external/v1/payment-pages/initiate-initialize-checkout-dynamic-virtual-account`
- `payload: InitiateCheckoutDvaPayload` **(Required)**
  - `accessCode?: string` — Checkout session access code (`access_code` alias also accepted).
  - `amount: number` — Numeric amount in Naira.
  - `email?: string` — Optional customer email address.
  - `pageReference?: string` — Optional page reference (`page_reference` alias also accepted).
  - `transferSelectedAt?: number` — Optional timestamp in milliseconds when transfer was selected.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
import type { InitiateCheckoutDvaPayload } from "paymish-typescript-sdk";

const dvaPayload: InitiateCheckoutDvaPayload = {
  accessCode: "ACS_98765",
  amount: 15000,
  email: "customer@example.com",
  pageReference: "PAGE_REF_01",
};

const dva = await paymish.paymentPages.initiateCheckoutDynamicVirtualAccount(dvaPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listPaymentPages(options?)`

Retrieves a list of payment pages via the transaction service.

- **Endpoint:** `GET /api/transaction-service/external/v1/payment-pages`
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord[]>>`

```javascript
const txPages = await paymish.paymentPages.listPaymentPages({
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createPaymentPageTransactionService(payload?, options?)`

Creates a payment page via the transaction service.

- **Endpoint:** `POST /api/transaction-service/external/v1/payment-pages`
- `payload?: CreateTransactionPaymentPagePayload` **(Optional)** — Optional payload data (defaults to `{}`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PaymentPageRecord>>`

```javascript
const createdTxPage =
  await paymish.paymentPages.createPaymentPageTransactionService(
    { name: "Quick Checkout Page" },
    { headers: { Authorization: "Bearer YOUR_TOKEN" } },
  );
```

### Plans Resource (`paymish.plans`)

#### `createPlan(payload, options?)`

Creates a new recurring payment plan.

- **Endpoint:** `POST /api/payment-service/external/v1/plans/create-plan`
- `payload: CreatePlanPayload` **(Required)**
  - `businessId: number` — Business identifier.
  - `planName: string` — Name of the plan.
  - `planDescription: string` — Description of the plan.
  - `planAmount: number` — Plan charge amount.
  - `interval: string` — Billing interval (e.g., `Daily`, `Weekly`, `Monthly`, `Quarterly`, `Biannually`, `Annually`).
  - `maxNoOfPayment: number` — Maximum number of payments allowed.
  - `isSubscriptionPageForThisPlan: boolean` — Whether a subscription page exists for this plan.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord>>`

```javascript
import type { CreatePlanPayload } from "paymish-typescript-sdk";

const payload: CreatePlanPayload = {
  businessId: 10,
  planName: "Pro Monthly",
  planDescription: "Monthly access to pro features",
  planAmount: 15000,
  interval: "Monthly",
  maxNoOfPayment: 12,
  isSubscriptionPageForThisPlan: true,
};

const created = await paymish.plans.createPlan(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getPlans(params?, options?)`

Retrieves a paginated list of payment plans with optional filter parameters.

- **Endpoint:** `GET /api/payment-service/external/v1/plans/get-plans`
- `params?: GetPlansParams` **(Optional)** — Filter and pagination options including `status`, `interval`, `noOfSubscriptions`, `noOfSubscriptionType`, `amount`, `amountType`, `revenueAmount`, `revenueType`, `searchPlanText`, `startDate`, `endDate`, `limit`, and `page`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord[]>>`

```javascript
const plans = await paymish.plans.getPlans(
  { status: "Active", interval: "Monthly", page: 1, limit: 10 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getPlanDetails(identifier, options?)`

Retrieves detailed information for a specific plan by ID or an object containing `planId` or `id`.

- **Endpoint:** `GET /api/payment-service/external/v1/plans/get-plan-details`
- `identifier: PlanIdentifierInput` **(Required)** — Plan ID (`number | string`) or an object containing `planId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord>>`

```javascript
const plan = await paymish.plans.getPlanDetails(25, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updatePlanDetails(payload, options?)`

Updates details for an existing plan.

- **Endpoint:** `PUT /api/payment-service/external/v1/plans/update-plan-details`
- `payload: UpdatePlanDetailsPayload` **(Required)**
  - `planId: number` — Plan identifier.
  - `planName: string` — Updated plan name.
  - `planDescription: string` — Updated plan description.
  - `planAmount: number` — Updated plan amount.
  - `interval: string` — Updated billing interval.
  - `maxNoOfPayment: number` — Updated maximum payment count.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord>>`

```javascript
import type { UpdatePlanDetailsPayload } from "paymish-typescript-sdk";

const updatePayload: UpdatePlanDetailsPayload = {
  planId: 25,
  planName: "Pro Monthly Plus",
  planDescription: "Updated monthly pro plan",
  planAmount: 20000,
  interval: "Monthly",
  maxNoOfPayment: 24,
};

const updated = await paymish.plans.updatePlanDetails(updatePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `deletePlan(payload, options?)`

Deletes or updates the status of an existing payment plan.

- **Endpoint:** `POST /api/payment-service/external/v1/plans/delete-plan`
- `payload: DeletePlanPayload` **(Required)**
  - `planId: number` — Plan identifier.
  - `status: string` — Target plan status action.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord>>`

```javascript
import type { DeletePlanPayload } from "paymish-typescript-sdk";

const deletePayload: DeletePlanPayload = {
  planId: 25,
  status: "Archived",
};

const deleted = await paymish.plans.deletePlan(deletePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listPlansTransactionService(params?, options?)`

Retrieves a list of payment plans via the transaction service.

- **Endpoint:** `GET /api/transaction-service/external/v1/plans`
- `params?: ListTransactionPlansParams` **(Optional)** — Optional query parameters such as `page`, `limit`, and `search`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord[]>>`

```javascript
const txPlans = await paymish.plans.listPlansTransactionService(
  { page: 1, limit: 10 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `createPlanTransactionService(payload?, options?)`

Creates a new payment plan via the transaction service.

- **Endpoint:** `POST /api/transaction-service/external/v1/plans`
- `payload?: CreateTransactionPlanPayload` **(Optional)** — Optional plan creation payload (defaults to `{}`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PlanRecord>>`

```javascript
const createdTxPlan = await paymish.plans.createPlanTransactionService(
  { name: "Starter Plan" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

### Products Resource (`paymish.products`)

#### `createProduct(payload, options?)`

Creates a new product.

- **Endpoint:** `POST /api/payment-service/external/v1/products/create-product`
- `payload: CreateProductPayload` **(Required)**
  - `businessId: string | number` — Target business identifier.
  - `productName: string` — Product name.
  - `productDescription: string` — Product description.
  - `productPrice: string | number` — Product price.
  - `quantityType: string` — Quantity type (e.g., `unit`, `weight`, `Limited`, `Unlimited`).
  - `quantityStock: number` — Available stock count.
  - `isPhysical: boolean` — Whether the product is a physical item.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
import type { CreateProductPayload } from "paymish-typescript-sdk";

const payload: CreateProductPayload = {
  businessId: 10,
  productName: "Wireless Mechanical Keyboard",
  productDescription: "Compact hot-swappable keyboard",
  productPrice: "45000",
  quantityType: "unit",
  quantityStock: 25,
  isPhysical: true,
};

const created = await paymish.products.createProduct(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getProducts(params?, options?)`

Retrieves a paginated list of products with optional filter and pagination parameters.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-products`
- `params?: GetProductsParams` **(Optional)** — Query parameters including `status`, `quantityType`, `quantityStock`, `quantityStockType`, `productPrice`, `productPriceType`, `searchPlanText`, `startDate`, `endDate`, `limit`, and `page`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord[]>>`

```javascript
const products = await paymish.products.getProducts(
  { status: true, quantityType: "Limited", limit: 10, page: 1 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getProductDetails(identifier, options?)`

Retrieves detailed information for a specific product by ID or an object containing `productId` or `id`.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-product-details`
- `identifier: ProductIdentifierInput` **(Required)** — Product ID (`string | number`) or an object containing `productId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
const product = await paymish.products.getProductDetails("PROD_001", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateProductDetails(payload, options?)`

Updates detailed configuration, inventory, checkout, and notification settings for an existing product.

- **Endpoint:** `PUT /api/payment-service/external/v1/products/update-product-details`
- `payload: UpdateProductDetailsPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `productName: string` — Product name.
  - `productDescription: string` — Product description.
  - `productPrice: string | number` — Product price.
  - `quantityType: string` — Stock quantity type (`Limited` or `Unlimited`).
  - `quantityStock: number` — Stock quantity.
  - `minOrder: number` — Minimum order quantity.
  - `maxOrder: number` — Maximum order quantity.
  - `lowStockAlert: boolean` — Whether low-stock alerts are enabled.
  - `notifyStock: number` — Stock threshold for alerts.
  - `shareableUrl: string` — Shareable product URL.
  - `productBackgroundColor: string` — Background color hex or value.
  - `deliveryAddress: string` — Delivery address setting (`Disabled` or `Required`).
  - `deliveryNote: string` — Delivery note setting (`Disabled`, `Required`, or `Optional`).
  - `redirectAfterPaymentLink: string` — Redirect URL after payment.
  - `successMessage: string` — Post-payment confirmation message.
  - `sendNotification: string` — Notification setting.
  - `isActive: boolean` — Whether the product is active.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
import type { UpdateProductDetailsPayload } from "paymish-typescript-sdk";

const updatePayload: UpdateProductDetailsPayload = {
  productId: "PROD_001",
  productName: "Wireless Mechanical Keyboard Pro",
  productDescription: "Updated description",
  productPrice: "50000",
  quantityType: "Limited",
  quantityStock: 30,
  minOrder: 1,
  maxOrder: 5,
  lowStockAlert: true,
  notifyStock: 5,
  shareableUrl: "https://paymish.example/p/keyboard-pro",
  productBackgroundColor: "#ffffff",
  deliveryAddress: "Required",
  deliveryNote: "Optional",
  redirectAfterPaymentLink: "https://paymish.example/thanks",
  successMessage: "Payment received",
  sendNotification: "email",
  isActive: true,
};

const updated = await paymish.products.updateProductDetails(updatePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `deleteProduct(payload, options?)`

Deletes or updates the status of an existing product.

- **Endpoint:** `POST /api/payment-service/external/v1/products/delete-product`
- `payload: ProductStatusActionPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `status: boolean` — Product status action flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
import type { ProductStatusActionPayload } from "paymish-typescript-sdk";

const deletePayload: ProductStatusActionPayload = {
  productId: "PROD_001",
  status: false,
};

await paymish.products.deleteProduct(deletePayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### archiveProduct(payload, options?)

Archives or unarchives an existing product.

- **Endpoint:** `POST /api/payment-service/external/v1/products/archive-product`
- `payload: ProductStatusActionPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `status: boolean` — Archive status action flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
await paymish.products.archiveProduct(
  { productId: "PROD_001", status: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `productUploadMedia(payload, options?)`

Uploads a media file for a product using `multipart/form-data` (accepts a `FormData` instance or a plain object converted automatically to `FormData`).

- **Endpoint:** `POST /api/payment-service/external/v1/products/product-upload-media`
- `payload: ProductFileUploadInput` (`FormData | ProductFileUploadObjectPayload`, **Required**)
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `media: ProductUploadFile` — Media file, Blob, File, stream, or upload value.
- `options?: RequestOptions` **(Optional)** — Custom headers, idempotencyKey, or customTimeout.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord>>`

```javascript
const formData = new FormData();
formData.append("productId", "PROD_001");
formData.append(
  "media",
  new Blob(["image-bytes"], { type: "image/png" }),
  "keyboard.png",
);

const uploaded = await paymish.products.productUploadMedia(formData, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getProductMedia(identifier, options?)`

Retrieves media items associated with a specific product.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-product-media`
- `identifier: ProductIdentifierInput` **(Required)** — Product ID (`string | number`) or an object containing `productId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord[]>>`

```javascript
const mediaList = await paymish.products.getProductMedia("PROD_001", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `deleteProductMedia(payload, options?)`

Deletes or updates the status of an existing product media item.

- **Endpoint:** `POST /api/payment-service/external/v1/products/delete-product-media`
- `payload: DeleteProductMediaPayload (Required)`
  - `mediaId: string | number` — Media item identifier.
  - `status: boolean` — Status action flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord>>`

```javascript
await paymish.products.deleteProductMedia(
  { mediaId: "MED_101", status: false },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getProductInventoryDetails(identifier, options?)`

Retrieves inventory details for a specific product.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-product-inventory-details`
- `identifier: ProductIdentifierInput` **(Required)** — Product ID (`string | number`) or an object containing `productId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductInventoryRecord>>`

```javascript
const inventory = await paymish.products.getProductInventoryDetails(
  "PROD_001",
  {
    headers: { Authorization: "Bearer YOUR_TOKEN" },
  },
);
```

#### `addDigitalDownloadFiles(payload, options?)`

Uploads a digital download file for a product using `multipart/form-data` (accepts a `FormData` instance or a plain object converted automatically to `FormData`).

- **Endpoint:** `POST /api/payment-service/external/v1/products/add-digital-download-files`
- `payload: ProductFileUploadInput` (`FormData | ProductFileUploadObjectPayload`, **Required**)
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `media: ProductUploadFile` — Digital file, Blob, File, stream, or upload value.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord>>`

```javascript
const downloadForm = new FormData();
downloadForm.append("productId", "PROD_002");
downloadForm.append(
  "media",
  new Blob(["ebook-content"], { type: "application/pdf" }),
  "guide.pdf",
);

const addedFile = await paymish.products.addDigitalDownloadFiles(downloadForm, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getDigitalDownloadFiles(identifier, options?)`

Retrieves digital download files associated with a specific product.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-digital-download-files`
- `identifier: ProductIdentifierInput` **(Required)** — Product ID (`string | number`) or an object containing `productId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord[]>>`

```javascript
const files = await paymish.products.getDigitalDownloadFiles("PROD_002", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `renameDigitalDownloadFiles(payload, options?)`

Renames an existing digital download file associated with a product.

- **Endpoint:** `PUT /api/payment-service/external/v1/products/rename-digital-download-files`
- `payload: RenameDigitalDownloadFilePayload` **(Required)
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `digitalDownloadFileId: string | number` — Digital download file identifier.
  - `fileName: string` — New file name.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord>>`

```javascript
await paymish.products.renameDigitalDownloadFiles(
  {
    productId: "PROD_002",
    digitalDownloadFileId: "FILE_12",
    fileName: "updated-guide.pdf",
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deleteDigitalDownloadFiles(payload, options?)`

Deletes or updates the status of an existing digital download file.

- **Endpoint:** `POST /api/payment-service/external/v1/products/delete-digital-download-files`
- `payload: DeleteDigitalDownloadFilePayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `digitalDownloadFileId: string | number` — Digital download file identifier.
  - `status: boolean` — Status action flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductMediaRecord>>`

```javascript
await paymish.products.deleteDigitalDownloadFiles(
  {
    productId: "PROD_002",
    digitalDownloadFileId: "FILE_12",
    status: false,
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `setDownloadLinkExpiry(payload, options?)`

Configures download link expiration settings for a product.

- **Endpoint:** `PUT /api/payment-service/external/v1/products/set-download-link-expiry`
- `payload: SetDownloadLinkExpiryPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `isDownloadLinkExpiry: boolean` — Whether download link expiry is enabled.
  - `downloadLinkExpiryDuration: string` — Duration for which download links remain valid.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ProductRecord>>`

```javascript
await paymish.products.setDownloadLinkExpiry(
  {
    productId: "PROD_002",
    isDownloadLinkExpiry: true,
    downloadLinkExpiryDuration: "7d",
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `addDeliveryFees(payload, options?)`

Adds a location-based delivery fee to a product.

- **Endpoint:** `POST /api/payment-service/external/v1/products/add-delivery-fees`
- `payload: AddDeliveryFeesPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `location: string` — Delivery location.
  - `fees: string | number` — Delivery fee amount.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DeliveryFeeRecord>>`

```javascript
await paymish.products.addDeliveryFees(
  {
    productId: "PROD_001",
    location: "Lagos",
    fees: "2500",
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getDeliveryFees(identifier, options?)`

Retrieves delivery fees for a specific product.

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-delivery-fees`
- `identifier: ProductIdentifierInput` **(Required)** — Product ID (`string | number`) or an object containing `productId` or `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DeliveryFeeRecord[]>>`

```javascript
const fees = await paymish.products.getDeliveryFees("PROD_001", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateDeliveryFees(payload, options?)`

Updates an existing delivery fee record for a product.

- **Endpoint:** `PUT /api/payment-service/external/v1/products/update-delivery-fees`
- `payload: UpdateDeliveryFeesPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `deliveryFeesId: string | number` — Delivery fee record identifier.
  - `location: string` — Updated delivery location.
  - `fees: string | number` — Updated delivery fee amount.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DeliveryFeeRecord>>`

```javascript
await paymish.products.updateDeliveryFees(
  {
    productId: "143",
    deliveryFeesId: "22",
    location: "Kaduna State",
    fees: "25.00",
  },
  { headers: { Authorization: "Bearer YOUR_SECRET_KEY" } },
);
```

#### `deleteDeliveryFees(payload, options?)`

Deletes or updates the status of an existing delivery fee record.

- **Endpoint:** `POST /api/payment-service/external/v1/products/delete-delivery-fees`
- `payload: DeleteDeliveryFeesPayload` **(Required)**
  - `productId: ProductId` (`string | number`) — Product identifier.
  - `deliveryFeesId: string | number` — Delivery fee record identifier.
  - `status: boolean` — Status action flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DeliveryFeeRecord>>`

```javascript
await paymish.products.deleteDeliveryFees(
  {
    productId: "PROD_001",
    deliveryFeesId: "FEE_05",
    status: false,
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `slugExist(payload, options?)`

Checks whether a product slug already exists.

- **Endpoint:** `POST /api/payment-service/external/v1/products/slugExist`
- `payload: SlugCheckInput` **(Required)** — Slug string or an object containing `slug`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<Record<string, unknown>>>`

```javascript
const slugResult = await paymish.products.slugExist(
  "wireless-mechanical-keyboard",
  {
    headers: { Authorization: "Bearer YOUR_TOKEN" },
  },
);
```

#### `addDiscountCode(payload, options?)`

Creates a new discount code.

- **Endpoint:** `POST /api/payment-service/external/v1/products/add-discount-code`
- `payload: AddDiscountCodePayload` **(Required)**
  - `code: string` — Discount code string.
  - `value: number` — Discount value.
  - `discounttype: string` — Discount type.
  - `productId?: number | string` — Optional associated product ID.
  - `minOrderAmount?: number` — Optional minimum order amount.
  - `maxUsePerCustomer?: number` — Optional maximum redemptions per customer.
  - `maxClaims?: number` — Optional maximum total redemptions.
  - `startDate?: string` — Optional start date.
  - `endDate?: string` — Optional end date.
  - `isActive?: boolean` — Optional active status flag.
  - `isDelete?: boolean` — Optional deleted flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DiscountCodeRecord>>`

```javascript
import type { AddDiscountCodePayload } from "paymish-typescript-sdk";

const discountPayload: AddDiscountCodePayload = {
  productId: "PROD_001",
  code: "SAVE10",
  value: 10,
  discounttype: "percentage",
  isActive: true,
};

const createdCode = await paymish.products.addDiscountCode(discountPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getDiscountCodes(params?, options?)`

Retrieves discount codes filtered by optional query parameters (`productId`, `code`).

- **Endpoint:** `GET /api/payment-service/external/v1/products/get-discount-codes`
- `params?: GetDiscountCodesParams` **(Optional)** — Query parameters including `productId` and `code`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DiscountCodeRecord[]>>`

```javascript
const codes = await paymish.products.getDiscountCodes(
  { productId: "PROD_001", code: "SAVE10" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `updateDiscountCodeDetails(payload?, options?)`

Updates details for an existing discount code.

- **Endpoint:** `PUT /api/payment-service/external/v1/products/update-discount-code-details`
- `payload?: UpdateDiscountCodeDetailsPayload` **(Optional)** — Discount code update payload (defaults to `{}`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DiscountCodeRecord>>`

```javascript
await paymish.products.updateDiscountCodeDetails(
  { discountCodeId: "DISC_01", value: 15 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `verifyDiscountCode(payload, options?)`

Verifies a discount code, with an optional `productId` query parameter.

- **Endpoint:** `POST /api/payment-service/external/v1/products/verify-discount-code`
- `payload: VerifyDiscountCodePayload` **(Required)**
  - `code: string` — Discount code to verify.
  - `productId?: ProductId` — Optional product ID appended as a query parameter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DiscountCodeRecord>>`

```javascript
const verification = await paymish.products.verifyDiscountCode(
  {
    productId: "123",
    code: "SUMMER20",
  },
  { headers: { Authorization: "Bearer YOUR_SECRET_KEY" } },
);
```

### Recipients Resource (`paymish.recipients`)

#### `getRecipientList(params, options?)`

Retrieves a paginated list of transfer recipients for a business.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/get-recipient-list`
- `params: GetRecipientListParams` **(Required)**
  - `businessId: string | number` — Business identifier.
  - `limit: number` — Number of results per page.
  - `page: number` — Page number to retrieve.
  - `status?: boolean` — Optional filter by active (`true`) or inactive (`false`) recipient status.
  - `searchRecipientAccountName?: string` — Optional search filter for recipient account name.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RecipientRecord[]>>`

```javascript
import type { GetRecipientListParams } from "paymish-typescript-sdk";

const params: GetRecipientListParams = {
  businessId: "BIZ_001",
  limit: 10,
  page: 1,
  status: true,
  searchRecipientAccountName: "Adebayo",
};

const recipients = await paymish.recipients.getRecipientList(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getRecipientDetails(identifier, options?)`

Retrieves details for a specific transfer recipient by recipient code string or an object containing `recipientCode`.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/get-recipient-details`
- `identifier: RecipientCodeInput` **(Required)** — Recipient code (`string`) or an object containing `recipientCode`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RecipientRecord>>`

```javascript
const recipient = await paymish.recipients.getRecipientDetails("RCP_12345", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `deleteRecipient(identifier, options?)`

Deletes a transfer recipient by recipient ID or an object containing `recipientId`.

- **Endpoint:** `DELETE /api/transaction-service/external/v1/transfer/recipient`
- `identifier: RecipientIdInput` (Required) — Recipient ID (`string | number`) or an object containing `recipientId`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RecipientRecord>>`

```javascript
await paymish.recipients.deleteRecipient("RCP_ID_99", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `blacklistRecipient(payload, options?)`

Blacklists or unblacklists a transfer recipient.

- **Endpoint:** `POST /api/transaction-service/external/v1/transfer/blacklist-recipient`
- `payload: BlacklistRecipientPayload` **(Required)**
  - `recipientId: RecipientId` (`string | number`) — Recipient identifier.
  - `isBlackListed: boolean` — Whether to blacklist (`true`) or unblacklist (`false`) the recipient.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RecipientRecord>>`

```javascript
import type { BlacklistRecipientPayload } from "paymish-typescript-sdk";

const blacklistPayload: BlacklistRecipientPayload = {
  recipientId: "RCP_ID_99",
  isBlackListed: true,
};

const updated = await paymish.recipients.blacklistRecipient(blacklistPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Settlements Resource (`paymish.settlements`)

#### `listSettlements(params?, options?)`

Retrieves a paginated list of settlements with optional status, date range, and pagination filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/settlements`
- `params?: ListSettlementsParams` **(Optional)**
  - `page?: number` — Page number for pagination.
  - `limit?: number` — Number of items to return per page.
  - `status?: string` — Settlement status filter (e.g., `"Paid"`, `"Unpaid"`).
  - `from?: string` — Start settlement date (`YYYY-MM-DD`).
  - `to?: string` — End settlement date (`YYYY-MM-DD`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SettlementRecord[]>>`

```javascript
import type { ListSettlementsParams } from "paymish-typescript-sdk";

const params: ListSettlementsParams = {
  page: 1,
  limit: 20,
  status: "Paid",
  from: "2026-11-01",
  to: "2026-11-30",
};

const settlements = await paymish.settlements.listSettlements(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listSettlementTransactions(reference, params?, options?)`

Retrieves transactions associated with a specific settlement reference, with optional pagination.

- **Endpoint:** `GET /api/transaction-service/external/v1/settlements/{reference}/transactions`
- `reference: SettlementReferenceInput` **(Required)** — Settlement reference string (e.g., `"PAY_xxx"`) or an object containing `reference`.
- `params?: ListSettlementTransactionsParams` **(Optional)**
  - `page?: number` — Page number for pagination.
  - `limit?: number` — Number of items to return per page.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SettlementTransactionRecord[]>>`

```javascript
const txList = await paymish.settlements.listSettlementTransactions(
  "PAY_987654321",
  { page: 1, limit: 15 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

### SplitPages Resource (`paymish.splitPages`)

#### `createSplitPage(payload, options?)`

Creates a new split page configuration.

- **Endpoint:** `POST /api/transaction-service/external/v1/split-page`
- `payload: CreateSplitPagePayload` **(Required)**
  - `name: string` — Split page name.
  - `type: string` — Split type (e.g., `"percentage"`, `"fixed"`).
  - `currency: string` — Currency code (e.g., `"NGN"`).
  - `integration: number` — Integration identifier.
  - `domain: string` — Domain associated with the split page.
  - `active: boolean` — Whether the split page is active.
  - `bearer_type?: string` — Optional fee bearer type.
  - `bearer_subaccount?: string` — Optional fee bearer subaccount code.
  - `createdAt?: string` — Optional creation timestamp.
  - `updatedAt?: string` — Optional last-updated timestamp.
  - `is_dynamic?: boolean` — Optional dynamic split indicator.
  - `subaccounts?: SplitSubaccountConfig[]` — Optional subaccount split entries.
  - `id?: number` — Optional split page identifier.
  - `split_code?: string` — Optional split page code.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord[]>>`

```javascript
import type { CreateSplitPagePayload } from "paymish-typescript-sdk";

const payload: CreateSplitPagePayload = {
  name: "Tuition Split Page",
  type: "percentage",
  currency: "NGN",
  integration: 12,
  domain: "live",
  active: true,
  subaccounts: [{ sub_account_id: "ACCT_SUB_01", share: 20 }],
};

const created = await paymish.splitPages.createSplitPage(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getAllSplitPages(params, options?)`

Retrieves a paginated list of all split pages with required pagination and sort parameters plus optional filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/split-page/all`
- `params: GetAllSplitPagesParams` **(Required)**
  - `page: number` — Page number to retrieve.
  - `limit: number` — Number of items per page.
  - `sort: string` — Sort order or criteria.
  - `searchString?: string` — Optional search query string.
  - `status?: boolean` — Optional active/inactive status filter.
  - `splitType?: string` — Optional split type filter (`"percentage"`, `"fixed"`).
  - `category?: boolean` — Optional category filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord[]>>`

```javascript
import type { GetAllSplitPagesParams } from "paymish-typescript-sdk";

const params: GetAllSplitPagesParams = {
  page: 1,
  limit: 10,
  sort: "DESC",
  splitType: "percentage",
};

const pages = await paymish.splitPages.getAllSplitPages(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getSplitPageById(identifier, options?)`

Retrieves a split page by its ID or an object containing `id`.

- **Endpoint:** `GET /api/transaction-service/external/v1/split-page/{id}`
- `identifier: SplitPageIdentifierInput` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
const page = await paymish.splitPages.getSplitPageById(42, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateSplitPage(identifier, payload, options?)`

Updates an existing split page by ID (accepts (`id`, `payload`, `options`) or a single object containing `id` and update fields).

- **Endpoint:** `PUT /api/transaction-service/external/v1/split-page/{id}`
- `identifier: SplitPageIdentifierInput | UpdateSplitPagePayload` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `payload?: UpdateSplitPagePayload` **(Optional when `id` is passed inside `identifier`)** — Fields to update on the split page (such as `name`, `active`, or `subaccounts`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
const updated = await paymish.splitPages.updateSplitPage(
  42,
  { name: "Updated Tuition Split Page", active: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deleteSplitPage(identifier, options?)`

Deletes a split page by ID or an object containing `id`.

- **Endpoint:** `DELETE /api/transaction-service/external/v1/split-page/{id}`
- `identifier: SplitPageIdentifierInput` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
await paymish.splitPages.deleteSplitPage(42, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `addSubaccountToSplitPage(identifier, payload?, options?)`

Adds a subaccount to an existing split page.

- **Endpoint:** `POST /api/transaction-service/external/v1/split-page/{id}/subaccount/add`
- `identifier: SplitPageIdentifierInput | SplitSubaccountActionPayload` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `payload?: SplitSubaccountActionPayload` **(Optional when `id` is passed inside `identifier`)**
  - `share: number` — Subaccount share allocation.
  - `sub_account_id: string` — Subaccount identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
await paymish.splitPages.addSubaccountToSplitPage(
  42,
  { share: 15, sub_account_id: "ACCT_SUB_02" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `updateSubaccountInSplitPage(identifier, payload?, options?)`

Updates an existing subaccount configuration on a split page.

- **Endpoint:** `PUT /api/transaction-service/external/v1/split-page/{id}/subaccount/update`
- `identifier: SplitPageIdentifierInput | SplitSubaccountActionPayload` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `payload?: SplitSubaccountActionPayload` **(Optional when `id` is passed inside `identifier`)**
  - `share: number` — Updated subaccount share allocation.
  - `sub_account_id: string` — Subaccount identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
await paymish.splitPages.updateSubaccountInSplitPage(
  42,
  { share: 25, sub_account_id: "ACCT_SUB_02" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deleteSubaccountFromSplitPage(identifier, options?)`

Deletes or removes a subaccount from a split page.

- **Endpoint:** `DELETE /api/transaction-service/external/v1/split-page/{id}/subaccount/delete`
- `identifier: SplitPageIdentifierInput` **(Required)** — Split page ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SplitPageRecord>>`

```javascript
await paymish.splitPages.deleteSubaccountFromSplitPage(42, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Subaccounts Resource (`paymish.subaccounts`)

#### `createSubaccount(payload, options?)`

Creates a new subaccount for split settlements.

- **Endpoint:** `POST /api/transaction-service/external/v1/subaccounts/`
- `payload: CreateSubaccountPayload` **(Required)**
  - `business_name: string` — Name of the business associated with the subaccount.
  - `account_number: string` — Settlement bank account number.
  - `percentage_charge: number` — Percentage share or charge for the subaccount.
  - `currency: string` — Currency code (e.g., `"NGN"`).
  - `bank: number` — Bank identifier or code.
  - `account_name: string` — Account holder name.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubaccountRecord>>`

```javascript
import type { CreateSubaccountPayload } from "paymish-typescript-sdk";

const payload: CreateSubaccountPayload = {
  business_name: "Adebayo Supplies Ltd",
  account_number: "0123456789",
  percentage_charge: 15,
  currency: "NGN",
  bank: 58,
  account_name: "Adebayo Supplies Ltd",
};

const created = await paymish.subaccounts.createSubaccount(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getAllSubaccounts(params, options?)`

Retrieves a paginated list of all subaccounts with required pagination and sort parameters plus an optional search filter.

- **Endpoint:** `GET /api/transaction-service/external/v1/subaccounts/all`
- `params: GetAllSubaccountsParams` **(Required)**
  - `page: number` — Page number to retrieve.
  - `limit: number` — Number of items per page.
  - `sort: string` — Sort direction (e.g., `"ASC"` or `"DESC"`).
  - `sortKey: string` — Field name to sort by.
  - `searchString?: string` — Optional search string to filter results.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubaccountRecord[]>>`

```javascript
import type { GetAllSubaccountsParams } from "paymish-typescript-sdk";

const params: GetAllSubaccountsParams = {
  page: 1,
  limit: 10,
  sort: "DESC",
  sortKey: "createdAt",
  searchString: "Adebayo",
};

const subaccounts = await paymish.subaccounts.getAllSubaccounts(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getSubaccountById(identifier, options?)`

Retrieves a subaccount by its its ID or an object containing `id`.

- **Endpoint:** `GET /api/transaction-service/external/v1/subaccounts/{id}`
- `identifier: SubaccountIdentifierInput` **(Required)** — Subaccount ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubaccountRecord>>`

```javascript
const subaccount = await paymish.subaccounts.getSubaccountById(88, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateSubaccount(identifier, payload?, options?)`

Updates an existing subaccount by ID (accepts `(id, payload, options)` or a single object containing `id` and update fields).

- **Endpoint:** `PUT /api/transaction-service/external/v1/subaccounts/{id}`
- `identifier: SubaccountIdentifierInput | UpdateSubaccountPayload` **(Required)** — Subaccount ID (`number | string`) or an object containing `id`.
- `payload?: UpdateSubaccountPayload` **(Optional when `id` is passed inside `identifier`)** — Fields to update (`business_name`, `account_number`, `percentage_charge`, `currency`, `bank`, `account_name`, `active`, `migrate`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubaccountRecord>>`

```javascript
const updated = await paymish.subaccounts.updateSubaccount(
  88,
  { percentage_charge: 20, active: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deleteSubaccount(identifier, options?)`

Deletes a subaccount by its ID or an object containing `id`.

- **Endpoint:** `DELETE /api/transaction-service/external/v1/subaccounts/{id}`
- `identifier: SubaccountIdentifierInput` **(Required)** — Subaccount ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubaccountRecord>>`

```javascript
await paymish.subaccounts.deleteSubaccount(88, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Subscription Resource (`paymish.subscription`)

#### `getAllSubscriptions(params?, options?)`

Retrieves a paginated list of subscriptions with optional filter, date-window, and sorting parameters.

- **Endpoint:** `GET /api/payment-service/external/v1/subscription/all`
- `params?: GetAllSubscriptionsParams` **(Optional)**
  - `page?: number` — Page number for pagination.
  - `limit?: number` — Number of records per page.
  - `name?: string` — Filter by subscription or plan name.
  - `status?: string` — Filter by subscription status (e.g., `"active"`, `"expired"`).
  - `amount?: number` — Filter by subscription amount.
  - `expiry_start?: string` — Lower bound expiry date filter.
  - `expiry_end?: string` — Upper bound expiry date filter.
  - `sort?: string` — Field name to sort by (e.g., `"createdAt"`).
  - `order?: "asc" | "desc" | string` — Sort direction (`"asc"` or `"desc"`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubscriptionRecord[]>>`

```javascript
import type { GetAllSubscriptionsParams } from "paymish-typescript-sdk";

const params: GetAllSubscriptionsParams = {
  page: 1,
  limit: 20,
  status: "active",
  sort: "createdAt",
  order: "desc",
};

const subscriptions = await paymish.subscription.getAllSubscriptions(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createSubscription(payload, options?)`

Creates a new recurring subscription for a customer and plan.

- **Endpoint:** `POST /api/payment-service/external/v1/subscription`
- `payload: CreateSubscriptionPayload` **(Required)**
  - `planId: number | string` — Subscription plan identifier.
  - `planName: string` — Subscription plan name.
  - `customerId: string` — Subscribing customer identifier.
  - `amount: number` — Recurring charge amount.
  - `nextPaymentDate: string` — Scheduled date for the next payment.
  - `startDate: string` — Subscription start date.
  - `subscriptionCode: string` — Unique subscription code.
  - `paymentCount: number` — Number of completed payments so far.
  - `interval: string` — Billing interval (e.g., `"monthly"`, `"yearly"`).
  - `status: string` — Subscription status (e.g., `"active"`, `"canceled"`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubscriptionRecord>>`.

```javascript
import type { CreateSubscriptionPayload } from "paymish-typescript-sdk";

const payload: CreateSubscriptionPayload = {
  planId: 5,
  planName: "Pro Monthly",
  customerId: "CUS_001",
  amount: 15000,
  nextPaymentDate: "2027-01-06",
  startDate: "2026-12-06",
  subscriptionCode: "SUB_2026_001",
  paymentCount: 1,
  interval: "monthly",
  status: "active",
};

const created = await paymish.subscription.createSubscription(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getSubscriptionById(identifier, options?)`

Retrieves a subscription by its ID or an object containing `id`.

- **Endpoint:** `GET /api/payment-service/external/v1/subscription/{id}`
- `identifier: SubscriptionIdentifierInput` **(Required)** — Subscription ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubscriptionRecord>>`.

```javascript
const sub = await paymish.subscription.getSubscriptionById(101, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateSubscription(identifier, payload?, options?)`

Updates an existing subscription by ID (accepts `(id, payload, options)` or a single object containing `id` and update fields).

- **Endpoint:** `PUT /api/payment-service/external/v1/subscription/{id}`
- `identifier: SubscriptionIdentifierInput | UpdateSubscriptionPayload` **(Required)** — Subscription ID (`number | string`) or an object containing `id`.
- `payload?: UpdateSubscriptionPayload` **(Optional when `id` is passed inside identifier)** — Subscription fields to update.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubscriptionRecord>>`.

```javascript
const updated = await paymish.subscription.updateSubscription(
  101,
  { status: "canceled" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `deleteSubscription(identifier, options?)`

Deletes a subscription by its ID or an object containing `id`.

- **Endpoint:** `DELETE /api/payment-service/external/v1/subscription/{id}`
- `identifier: SubscriptionIdentifierInput` **(Required)** — Subscription ID (`number | string`) or an object containing `id`.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<SubscriptionRecord>>`.

```javascript
await paymish.subscription.deleteSubscription(101, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Transaction Resource (`paymish.transaction`)

#### `getDocuments(params, options?)`

Retrieves a paginated list of transaction documents with required pagination/business parameters and optional filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/list`
- `params: GetTransactionDocumentsParams` **(Required)**
  - `businessId: number | string` — Unique business identifier.
  - `limit: number` — Number of records per page.
  - `page: number` — Page number to retrieve.
  - `reference?: string` — Customer reference filter.
  - `transactionReference?: string` — Transaction reference filter.
  - `pageId?: string` — Payment page ID filter.
  - `status?: string` — Transaction status (e.g., `"completed"`, `"fail"`, `"initiated"`, `"reversed"`).
  - `channel?: string` — Payment channel (e.g., `"NIBSS"`, `"CARD"`, `"EBILL"`, `"NQR"`, `"USSD"`).
  - `amount?: string | number` — Transaction amount filter.
  - `search?: string` — Search string filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord[]>>`

```javascript
import type { GetTransactionDocumentsParams } from "paymish-typescript-sdk";

const params: GetTransactionDocumentsParams = {
  businessId: 10,
  limit: 20,
  page: 1,
  status: "completed",
  channel: "CARD",
};

const transactions = await paymish.transaction.getDocuments(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `transactionWithCard(payload, options?)`

Initiates a card transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-card`
- `payload: TransactionWithCardPayload` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `customerId: number | string` — Customer identifier.
  - `planId: number | string` — Plan identifier.
  - `channel: string` — Transaction channel.
  - `amount: number` — Transaction amount.
  - `cardNumber: number | string` — Card number.
  - `expiryYear: number | string` — Card expiry year.
  - `expiryMonth: number | string` — Card expiry month.
  - `cvv: number | string` — Card security code.
  - `ipAddress?: string` — Optional customer IP address.
  - `fees?: number` — Optional transaction fees.
  - `message?: string` — Optional transaction message.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
import type { TransactionWithCardPayload } from "paymish-typescript-sdk";

const cardPayload: TransactionWithCardPayload = {
  businessId: 10,
  customerId: 45,
  planId: 2,
  channel: "CARD",
  amount: 25000,
  cardNumber: "5399830000000001",
  expiryYear: "2028",
  expiryMonth: "09",
  cvv: "123",
  isLive: true,
};

const tx = await paymish.transaction.transactionWithCard(cardPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `transactionWithNdd(payload, options?)`

Initiates a transaction using NDD (Direct Debit).

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-ndd`
- `payload: TransactionWithNddPayload` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `customerId: number | string` — Customer identifier.
  - `planId: number | string` — Plan identifier.
  - `channel: string` — Transaction channel.
  - `amount: number` — Transaction amount.
  - `ndd: NdDetailsPayload` — Direct debit configuration object.
  - `ipAddress?: string` — Optional customer IP address.
  - `fees?: number` — Optional transaction fees.
  - `message?: string` — Optional transaction message.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
import type { TransactionWithNddPayload } from "paymish-typescript-sdk";

const nddPayload: TransactionWithNddPayload = {
  businessId: 10,
  customerId: 45,
  planId: 2,
  channel: "NDD",
  amount: 15000,
  ndd: { mandateCode: "MND_001" },
};

const tx = await paymish.transaction.transactionWithNdd(nddPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `transactionWithQr(payload, options?)`

Initiates a QR-based payment transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-qr`
- `payload: TransactionWithQrPayload` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `customerId: number | string` — Customer identifier.
  - `planId: number | string` — Plan identifier.
  - `channel: string` — Transaction channel.
  - `amount: number` — Transaction amount.
  - `mch_no: string` — Merchant number.
  - `sub_mch_no: string` — Sub-merchant number.
  - `ipAddress?: string` — Optional customer IP address.
  - `fees?: number` — Optional transaction fees.
  - `message?: string` — Optional transaction message.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
import type { TransactionWithQrPayload } from "paymish-typescript-sdk";

const qrPayload: TransactionWithQrPayload = {
  businessId: 10,
  customerId: 45,
  planId: 2,
  channel: "NQR",
  amount: 8000,
  mch_no: "MCH_100",
  sub_mch_no: "SUB_200",
};

const tx = await paymish.transaction.transactionWithQr(qrPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getBankList(params?, options?)`

Retrieves the list of available banks.

- **Endpoint:** `GET /api/transaction-service/external/v1/bank-list`
- `params?: GetBankListParams` **(Optional)**
  - `isLive?: boolean | string` — Optional live environment filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BankListItem[]>>`

```javascript
const banks = await paymish.transaction.getBankList(
  { isLive: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `transactionWithBank(payload, options?)`

Creates a transaction with a bank.

Initiates a bank-based payment transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-bank`
- `payload: TransactionWithBankPayload` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `customerId: number | string` — Customer identifier.
  - `channel: string` — Transaction channel.
  - `amount: number` — Transaction amount.
  - `AccountNumber: string` — Account number.
  - `DestinationInstitutionCode: string` — Destination bank institution code.
  - `pageId?: number | string` — Optional payment page ID.
  - `orderId?: number | string` — Optional order ID.
  - `ipAddress?: string` — Optional IP address.
  - `fees?: number` — Optional transaction fees.
  - `message?: string` — Optional message.
  - `location?: string` — Optional location coordinates.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
import type { TransactionWithBankPayload } from "paymish-typescript-sdk";

const bankPayload: TransactionWithBankPayload = {
  businessId: 10,
  customerId: 45,
  channel: "NIBSS",
  amount: 30000,
  AccountNumber: "0123456789",
  DestinationInstitutionCode: "058",
};

const tx = await paymish.transaction.transactionWithBank(bankPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `verifyBankDetails(payload, options?)`

Verifies bank account details using the destination institution code and account number.

- **Endpoint:** `POST /api/transaction-service/external/v1/bank-verify`
- `payload: VerifyBankDetailsPayload` **(Required)**
  - `DestinationInstitutionCode: string` — Destination bank institution code.
  - `AccountNumber: string` — Account number to verify.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BankVerificationResult>>`

```javascript
const verifiedBank = await paymish.transaction.verifyBankDetails(
  {
    DestinationInstitutionCode: "058",
    AccountNumber: "0123456789",
    isLive: true,
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `transactionWithUssd(payload, options?)`

Initiates a USSD payment transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-ussd`
- `payload: TransactionWithUssdPayload` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `customerId: number | string` — Customer identifier.
  - `channel: string` — Transaction channel.
  - `amount: number` — Transaction amount.
  - `pageId?: number | string` — Optional payment page ID.
  - `orderId?: number | string` — Optional order ID.
  - `ipAddress?: string` — Optional IP address.
  - `fees?: number` — Optional transaction fees.
  - `message?: string` — Optional message.
  - `location?: string` — Optional location coordinates.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
const ussdTx = await paymish.transaction.transactionWithUssd(
  {
    businessId: 10,
    customerId: 45,
    channel: "USSD",
    amount: 5000,
  },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `verifyUssdTransaction(payload, [options])`

Verifies the status of a USSD transaction.

- **Endpoint:** `POST /api/transaction-service/external/v1/transaction-with-ussd-verify`
- `payload: VerifyUssdTransactionPayload` **(Required)**
  - `ussdTransactionId: string` — USSD transaction identifier.
  - `isLive?: boolean` — Optional live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
const ussdStatus = await paymish.transaction.verifyUssdTransaction(
  { ussdTransactionId: "USSD_TX_001", isLive: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `refundTransaction(payload, options?)`

Refunds a transaction (full or partial) by transaction reference.

- **Endpoint:** `POST /api/transaction-service/external/v1/refund-transaction`
- `payload: RefundTransactionPayload` **(Required)**
  - `transactionRef: string` — Reference of the transaction to refund.
  - `amount: number` — Refund amount.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RefundRecord>>`

```javascript
const refund = await paymish.transaction.refundTransaction(
  { transactionRef: "TX_REF_001", amount: 5000 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getRefundList(params, options?)`

Retrieves a paginated list of refunds with optional status, amount, refund reference, and date filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/refund-list`
- `params: GetRefundListParams` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `limit: number` — Number of records per page.
  - `page: number` — Page number to retrieve.
  - `status?: string` — Optional refund status filter.
  - `amount?: number` — Optional refund amount filter.
  - `filterAmount?: "gt" | "lt" | "eq" | string` — Optional comparison operator for amount.
  - `from?: string` — Optional start date filter (ISO timestamp or date string).
  - `refundRefId?: string` — Optional refund reference or ID filter.
  - `to?: string` — Optional end date filter (ISO timestamp or date string).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RefundRecord[]>>`

```javascript
const refunds = await paymish.transaction.getRefundList(
  { businessId: 10, limit: 15, page: 1 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getRefundDetails(params, options?)`

Retrieves refund details using a business ID and either a transaction `reference` or a `refundId`.

- **Endpoint:** `GET /api/transaction-service/external/v1/refund-details`
- `params: GetRefundDetailsParams` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `reference?: string` — Transaction reference (required if `refundId` is omitted).
  - `refundId?: string` — Refund identifier (required if `reference` is omitted).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RefundRecord>>`

```javascript
const details = await paymish.transaction.getRefundDetails(
  { businessId: 10, reference: "TX_REF_001" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getRefundByReference(params, options?)`

Retrieves refund details by business ID and refund reference.

- **Endpoint:** `GET /api/transaction-service/external/v1/refund-by-reference`
- `params: GetRefundByReferenceParams` **(Required)**
  - `businessId: number | string` — Business identifier.
  - `reference: string` — Refund reference.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<RefundRecord>>`

```javascript
const refundByRef = await paymish.transaction.getRefundByReference(
  { businessId: 10, reference: "REF_123" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `verifyAccount(payload, [options])`

Verifies a bank account using a bank code and account number.

- **Endpoint:** `POST /api/transaction-service/external/v1/verify-account`
- `payload: VerifyAccountPayload` **(Required)**
  - `bankCode: string` — Bank code.
  - `accountNumber: string` — Account number.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<AccountVerificationResult>>`

```javascript
const account = await paymish.transaction.verifyAccount(
  { bankCode: "058", accountNumber: "0123456789" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getDebitAccounts(params?, options?)`

Retrieves debit accounts and their balances.

- **Endpoint:** `GET /api/transaction-service/external/v1/debit-accounts`
- `params?: GetDebitAccountsParams` **(Optional)**
  - `isLive?: boolean | string` — Optional live environment filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<DebitAccountRecord[]>>`

```javascript
const debitAccounts = await paymish.transaction.getDebitAccounts(
  { isLive: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getScheduledTransactions(params, options?)`

Retrieves scheduled transactions for a given schedule ID.

- **Endpoint:** `GET /api/transaction-service/external/v1/scheduled-transactions`
- `params: GetScheduledTransactionsParams` **(Required)**
  - `scheduleId: string` — Schedule identifier.
  - `isLive?: boolean | string` — Optional live environment filter.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<ScheduledTransactionRecord[]>>`

```javascript
const scheduled = await paymish.transaction.getScheduledTransactions(
  { scheduleId: "SCH_001", isLive: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

### Transactions Resource (`paymish.transactions`)

#### `verifyTransaction(reference, options?)`

Verifies a transaction using its unique reference string.

- **Endpoint:** `GET /api/transaction-service/external/v1/verify/{reference}`
- `reference: string` **(Required)** — Non-empty transaction reference string.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
const verified = await paymish.transactions.verifyTransaction("TX_REF_9001", {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getTransactionStatistics(params?, options?)`

Retrieves aggregate transaction statistics with optional query filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/listStatistics`
- `params?: TransactionQueryParams` **(Optional)** — Optional query parameters (such as `businessId`, `from`, `to`, or `status`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionStatistics>>`

```javascript
import type { TransactionQueryParams } from "paymish-typescript-sdk";

const params: TransactionQueryParams = {
  businessId: 10,
  from: "2026-11-01",
  to: "2026-12-07",
};

const stats = await paymish.transactions.getTransactionStatistics(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `exportTransactionsCsv(params?, options?)`

Exports transaction records as CSV data with optional query filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/csv-list`
- `params?: TransactionQueryParams` **(Optional)** — Optional query parameters (such as `businessId`, `from`, `to`, or `status`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<string | Record<string, unknown>>>`

```javascript
const csvExport = await paymish.transactions.exportTransactionsCsv(
  { businessId: 10, status: "completed" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `listPayPlusBanks(params?, options?)`

Retrieves the list of banks supported on PayPlus.

- **Endpoint:** `GET /api/transaction-service/external/v1/bank-list-payplus`
- `params?: TransactionQueryParams` **(Optional)** — Optional query parameters.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<PayPlusBankItem[]>>`

```javascript
const payPlusBanks = await paymish.transactions.listPayPlusBanks(undefined, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `fetchTransaction(id, options?)`

Fetches a single transaction record by its ID.

- **Endpoint:** `GET /api/transaction-service/external/v1/fetch/{id}`
- `id: number | string` **(Required)** — Transaction identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransactionRecord>>`

```javascript
const transaction = await paymish.transactions.fetchTransaction(504, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Transfer Resource (`paymish.transfer`)

#### `getAllBanks(params?, options?)`

Retrieves the list of banks available for transfers.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/all-banks`
- `params?: TransferQueryParams` **(Optional)** — Optional query parameters.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferBankItem[]>>`

```javascript
const banks = await paymish.transfer.getAllBanks(undefined, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createSingleTransfer(payload, options?)`

Initiates a single transfer to a recipient bank account.

- **Endpoint:** `POST /api/transaction-service/external/v1/transfer/create-single-transfer`
- `payload: CreateSingleTransferPayload` **(Required)**
  - `amount: number` — Amount to transfer in the smallest currency unit.
  - `bankCode: string` — Recipient bank code.
  - `bankName?: string` — Optional recipient bank name.
  - `accountNumber: string` — Recipient bank account number.
  - `accountName: string` — Recipient bank account name.
  - `emailAddress: string` — Recipient or notification email address.
  - `transferNote?: string` — Optional transfer note or memo.
  - `transferReference: string` — Unique transfer reference.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferRecord>>`

```javascript
import type { CreateSingleTransferPayload } from "paymish-typescript-sdk";

const payload: CreateSingleTransferPayload = {
  amount: 500000,
  bankCode: "058",
  bankName: "GTBank",
  accountNumber: "0123456789",
  accountName: "Chinedu Okafor",
  emailAddress: "chinedu@example.com",
  transferNote: "November payout",
  transferReference: "TRF_20261207_001",
};

const transfer = await paymish.transfer.createSingleTransfer(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getTransferList(params, options?)`

Retrieves a paginated list of transfers with required business/pagination parameters and optional filters.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/get-transfer-list`
- `params: GetTransferListParams` **(Required)**
  - `businessId: number | string` — Unique business identifier.
  - `limit: number` — Maximum records per page.
  - `page: number` — Page number to retrieve.
  - `transferReference?: string` — Optional transfer reference filter.
  - `status?: string` — Optional status filter (e.g., `"Successful"`, `"Failed"`, `"Pending"`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferRecord[]>>`

```javascript
import type { GetTransferListParams } from "paymish-typescript-sdk";

const params: GetTransferListParams = {
  businessId: 10,
  limit: 20,
  page: 1,
  status: "Successful",
};

const list = await paymish.transfer.getTransferList(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getBalance(params, options?)`

Retrieves the transfer balance for a business.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/balance`
- `params: GetTransferBalanceParams` **(Required)**
  - `businessId: number | string` — Unique business identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferBalanceData>>`

```javascript
const balance = await paymish.transfer.getBalance(
  { businessId: 10 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `getTransferDetails(params, options?)`

Retrieves details for a specific transfer using its `transferCode`.

- **Endpoint:** `GET /api/transaction-service/external/v1/transfer/transfer-details`
- `params: GetTransferDetailsParams` **(Required)**
  - `transferCode: string` — Unique transfer code.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferRecord>>`

```javascript
const details = await paymish.transfer.getTransferDetails(
  { transferCode: "TRF_CODE_001" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

#### `submitBulkTransfer(payload, options?)`

Submits a batch of transfers debited from a specified source account.

- **Endpoint:** `POST /api/transaction-service/external/v1/transfer/submit-bulk-transfer`
- `payload: SubmitBulkTransferPayload` **(Required)**
  - `debitBankCode: string` — Source debit bank code.
  - `debitAccountNumber: string` — Source debit account number.
  - `data: BulkTransferItem[]` — Array of transfer items to process.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferRecord>>`

```javascript
import type { SubmitBulkTransferPayload } from "paymish-typescript-sdk";

const bulkPayload: SubmitBulkTransferPayload = {
  debitBankCode: "058",
  debitAccountNumber: "0987654321",
  data: [
    {
      amount: 100000,
      bankCode: "044",
      accountNumber: "1122334455",
      accountName: "Amaka Eze",
      transferReference: "BLK_ITEM_001",
    },
  ],
};

const bulkResult = await paymish.transfer.submitBulkTransfer(bulkPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

### Transfers Resource (`paymish.transfers`)

#### `listTransfers(params?, options?)`

Retrieves a list of transfers with optional query parameters.

- **Endpoint:** `GET /api/transaction-service/external/v1/get-transfer-list`
- `params?: TransfersListParams` **(Optional)** — Optional query parameters (such as `businessId`, `page`, `limit`, `status`, or `transferReference`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferSummaryRecord[]>>`

```javascript
import type { TransfersListParams } from "paymish-typescript-sdk";

const params: TransfersListParams = {
  businessId: 10,
  page: 1,
  limit: 20,
  status: "Successful",
};

const transfers = await paymish.transfers.listTransfers(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `listRecipients(params?, options?)`

Retrieves a list of transfer recipients with optional query parameters.

- **Endpoint:** `GET /api/transaction-service/external/v1/get-recipient-list`
- `params?: TransfersListParams` **(Optional)** — Optional query parameters (such as `businessId`, `page`, `limit`, or `status`).
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<TransferRecipientRecord[]>>`

```javascript
const recipients = await paymish.transfers.listRecipients(
  { businessId: 10, page: 1, limit: 25 },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

### Utility Resource (`paymish.utility`)

#### `fetchBillerGroups(params?, options?)`

Retrieves available utility biller groups with optional query parameters.

- **Endpoint:** `GET /api/payment-service/external/v1/utility/biller-groups`
- `params?: UtilityQueryParams` **(Optional)** — Optional query parameters.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BillerGroupRecord[]>>`

```javascript
const billerGroups = await paymish.utility.fetchBillerGroups(undefined, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `fetchBillersByGroupId(groupId, options?)`

Retrieves billers belonging to a specific biller group ID.

- **Endpoint:** `GET /api/payment-service/external/v1/utility/billers/group/{groupId}`
- `groupId: number | string` **(Required)** — Biller group identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<BillerRecord[]>>`

```javascript
const billers = await paymish.utility.fetchBillersByGroupId(3, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `fetchPackagesByBillerId(billerId, options?)`

Retrieves utility packages or bundles available for a specific biller ID.

- **Endpoint:** `GET /api/payment-service/external/v1/utility/packages/biller/{billerId}`
- `billerId: number | string` **(Required)** — Biller identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<UtilityPackageRecord[]>>`

```javascript
const packages = await paymish.utility.fetchPackagesByBillerId(14, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `customerLookup(payload?, options?)`

Validates a customer identifier (such as a meter number or smartcard ID) for a utility biller or product.

- **Endpoint:** `POST /api/payment-service/external/v1/utility/transactions/customer-lookup`
- `payload?: UtilityCustomerLookupPayload` **(Optional)**
  - `customerId?: string` — Customer meter, account, or smartcard number.
  - `billerId?: number | string` — Biller identifier.
  - `productName?: string` — Utility product name.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<UtilityCustomerLookupResult>>`

```javascript
import type { UtilityCustomerLookupPayload } from "paymish-typescript-sdk";

const lookupPayload: UtilityCustomerLookupPayload = {
  customerId: "04123456789",
  billerId: 14,
  productName: "Prepaid Electricity",
};

const customerInfo = await paymish.utility.customerLookup(lookupPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `processPayment(payload?, options?)`

Processes a utility bill or bundle payment.

- **Endpoint:** `POST /api/payment-service/external/v1/utility/transactions/process-payment`
- `payload?: ProcessUtilityPaymentPayload` **(Optional)**
  - `paymentReference?: string` — Unique payment reference.
  - `customerId?: string` — Customer identifier (e.g., meter or phone number).
  - `packageSlug?: string` — Target package slug.
  - `channel?: string` — Payment channel (e.g., `"WEB"`).
  - `amount?: number` — Payment amount.
  - `customerName?: string` — Customer name.
  - `phoneNumber?: string` — Customer phone number.
  - `email?: string` — Customer email address.
  - `accountNumber?: string` — Account number.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<UtilityPaymentRecord>>`

```javascript
import type { ProcessUtilityPaymentPayload } from "paymish-typescript-sdk";

const paymentPayload: ProcessUtilityPaymentPayload = {
  paymentReference: "UTL_PAY_20261207_01",
  customerId: "04123456789",
  packageSlug: "ikedc-prepaid-1000",
  channel: "WEB",
  amount: 1000,
  customerName: "Adaeze Nwosu",
  phoneNumber: "08012345678",
  email: "adaeze@example.com",
};

const payment = await paymish.utility.processPayment(paymentPayload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `paymentLookup(params, options?)`

Checks the status and details of a utility payment using its `paymentReference`.

- **Endpoint:** `GET /api/payment-service/external/v1/utility/transactions/payment-lookup`
- `params: UtilityPaymentLookupParams` **(Required)**
  - `paymentReference: string` — Payment reference to look up.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<UtilityPaymentRecord>>`

```javascript
const status = await paymish.utility.paymentLookup(
  { paymentReference: "UTL_PAY_20261207_01" },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

### Virtual Accounts Resource (`paymish.virtualAccounts`)

#### `listVirtualAccounts(params?, options?)`

Retrieves a paginated list of virtual accounts with optional query parameters.

- **Endpoint:** `GET /api/transaction-service/external/v1/virtual-accounts`
- `params?: ListVirtualAccountsParams` **(Optional)**
  - `page?: number` — Page number for pagination.
  - `limit?: number` — Number of records per page.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<VirtualAccountRecord[]>>`

```javascript
import type { ListVirtualAccountsParams } from "paymish-typescript-sdk";

const params: ListVirtualAccountsParams = {
  page: 1,
  limit: 20,
};

const accounts = await paymish.virtualAccounts.listVirtualAccounts(params, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `createVirtualAccount(payload?, options?)`

Creates a new dedicated virtual account.

- **Endpoint:** `POST /api/transaction-service/external/v1/virtual-accounts`
- `payload?: CreateVirtualAccountPayload` **(Optional)**
  - `customerId?: string | number` — Customer identifier.
  - `accountName?: string` — Account holder or label name.
  - `currency?: string` — Currency code (e.g., `"NGN"`).
  - `bankCode?: string` — Preferred bank code.
  - `isLive?: boolean` — Live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<VirtualAccountRecord>>`

```javascript
import type { CreateVirtualAccountPayload } from "paymish-typescript-sdk";

const payload: CreateVirtualAccountPayload = {
  customerId: 72,
  accountName: "Kelechi Obi",
  currency: "NGN",
  isLive: true,
};

const created = await paymish.virtualAccounts.createVirtualAccount(payload, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `getVirtualAccount(id, options?)`

Retrieves virtual account details by ID.

- **Endpoint:** `GET /api/transaction-service/external/v1/virtual-accounts/{id}`
- `id: string | number` **(Required)** — Virtual account identifier.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<VirtualAccountRecord>>`

```javascript
const account = await paymish.virtualAccounts.getVirtualAccount(19, {
  headers: { Authorization: "Bearer YOUR_TOKEN" },
});
```

#### `updateVirtualAccount(id, payload?, options?)`

Updates an existing virtual account by ID.

- **Endpoint:** `PUT /api/transaction-service/external/v1/virtual-accounts/{id}`
- `id: string | number` **(Required)** — Virtual account identifier.
- `payload?: UpdateVirtualAccountPayload` **(Optional)**
  - `accountName?: string` — Updated account name.
  - `active?: boolean` — Active status flag.
  - `isLive?: boolean` — Live environment flag.
- `options?: RequestOptions` **(Optional)** — Custom headers, `idempotencyKey`, or `customTimeout`.
- **Returns:** `Promise<ApiResponse<VirtualAccountRecord>>`

```javascript
const updated = await paymish.virtualAccounts.updateVirtualAccount(
  19,
  { accountName: "Kelechi Obi - Tuition", active: true },
  { headers: { Authorization: "Bearer YOUR_TOKEN" } },
);
```

---

## Error Handling

All API-level failures, non-JSON response errors, and request timeouts throw a `PaymishError`.

```javascript
const Paymish = require("paymish-node.js-sdk");
const { PaymishError } = Paymish;

try {
  await paymish.business.getDetails();
} catch (error) {
  if (error instanceof PaymishError) {
    console.log(error.name); // "PaymishError"
    console.log(error.statusCode); // e.g., 400, 401, 408, 500
    console.log(error.message); // Human-readable error message
    console.log(error.errors); // Additional error details or server validation payload
    console.log(error.requestData); // Sanitized request payload (sensitive keys automatically redacted)
  }
}
```

---

## Advanced Per-Request Configuration

SDK resource methods accept an optional `options` argument that allows overriding headers or request timeout settings for single calls:

```javascript
await paymish.business.getDetails({
  headers: {
    Authorization: "Bearer YOUR_SECRET_KEY",
    "X-Custom-Header": "CustomValue",
  },
  customTimeout: 3000, // Enforce a 3-second timeout for this request only
});
```

---

## License

This project is licensed under the [ISC](https://www.isc.org/) License.
