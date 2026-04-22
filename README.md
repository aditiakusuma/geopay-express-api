# GeoPay Express API

Backend API for GeoPay Express built with AdonisJS and TypeScript.

## Setup

1. Install dependencies.

```bash
npm install
```

1. Copy the environment file.

```bash
cp .env.example .env
```

1. Start PostgreSQL.

```bash
docker compose up -d postgres
```

1. Run migrations and seeders.

```bash
node ace migration:run
node ace db:seed
```

1. Start the API server.

```bash
npm run dev
```

## Environment Notes

- Development uses PostgreSQL with `DB_CONNECTION=pg`.
- The default local Docker port is `54321`, which avoids conflicts with a host Postgres on `5432`.
- Automated tests use PostgreSQL with a dedicated `geopay_express_test` database.
- `PAYMENT_PROVIDER_MODE=mock` enables local payment simulation without Stripe credentials.
- Supported local mock place IDs are `mock:central-jakarta`, `mock:south-jakarta`, and `mock:tangerang`.

## API Overview

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/bookings`
- `POST /api/v1/webhooks/stripe`
- `POST /api/v1/test/simulate-payment-success`
- `POST /api/v1/test/simulate-payment-failed`

Postman collection: [docs/postman/geopay-express.postman_collection.json](/Users/aditiakusuma/Projects/APPS/geopay-express-api/docs/postman/geopay-express.postman_collection.json)

### Create Booking

```json
{
  "googlePlaceId": "mock:central-jakarta",
  "idempotencyKey": "booking-demo-001"
}
```

### Simulate Payment

```json
{
  "paymentIntentId": "pi_mock_123"
}
```

## Domain Model

The booking engine should be built around these core entities:

- `users`: authenticated customers that create bookings.
- `branches`: operational service points with coordinates and service radius.
- `pricing_profiles`: reusable pricing configurations assigned to branches.
- `pricing_tiers`: distance-based pricing rules stored in the database.
- `bookings`: immutable booking snapshot containing assigned branch, destination, totals, and payment state.
- `booking_price_breakdowns`: per-tier pricing lines captured at booking time.
- `payment_transactions`: internal record of Stripe payment intent lifecycle.
- `payment_webhook_events`: idempotent webhook inbox for synchronization and recovery.

## ERD

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : creates
    PRICING_PROFILES ||--o{ BRANCHES : assigned_to
    PRICING_PROFILES ||--o{ PRICING_TIERS : defines
    BRANCHES ||--o{ BOOKINGS : fulfills
    PRICING_PROFILES ||--o{ BOOKINGS : snapshots
    BOOKINGS ||--o{ BOOKING_PRICE_BREAKDOWNS : contains
    PRICING_TIERS ||--o{ BOOKING_PRICE_BREAKDOWNS : references
    BOOKINGS ||--o{ PAYMENT_TRANSACTIONS : pays

    USERS {
      int id PK
      string email
      string password
    }
    BRANCHES {
      int id PK
      int pricing_profile_id FK
      string code
      decimal latitude
      decimal longitude
      int service_radius_meters
      boolean is_active
    }
    PRICING_PROFILES {
      int id PK
      string name
      string currency
      boolean is_active
    }
    PRICING_TIERS {
      int id PK
      int pricing_profile_id FK
      int sequence
      int start_distance_meters
      int end_distance_meters
      int flat_fee_amount
      int per_km_fee_amount
    }
    BOOKINGS {
      int id PK
      int user_id FK
      int branch_id FK
      int pricing_profile_id FK
      string booking_code
      string google_place_id
      int distance_meters
      int total_amount
      string status
      string payment_status
      string stripe_payment_intent_id
    }
    BOOKING_PRICE_BREAKDOWNS {
      int id PK
      int booking_id FK
      int tier_id FK
      int distance_meters_in_tier
      int line_total_amount
    }
    PAYMENT_TRANSACTIONS {
      int id PK
      int booking_id FK
      string provider_payment_intent_id
      string status
      int amount
      string last_provider_event_id
    }
    PAYMENT_WEBHOOK_EVENTS {
      int id PK
      string event_id
      string event_type
      string processing_status
    }
```

## Architectural Notes

### Branch Assignment

Store branch coordinates and `service_radius_meters` in the database. Resolve the destination from `google_place_id`, compute the distance to each active branch, and choose the nearest branch that still covers the destination. Reject the booking if no branch is within service radius.

### Dynamic Pricing

All distance rules live in `pricing_tiers`. Pricing is calculated progressively by tier using money in minor units and distance in meters. Variable tier fees are rounded up with `ceil`, and the booking saves both the final totals and a row-per-tier breakdown so historical bookings remain accurate after administrators update pricing rules.

### Payment Synchronization

Treat Stripe as an eventually consistent external system:

- Create the booking and internal payment transaction inside one database transaction.
- Store Stripe identifiers and idempotency keys on `bookings` and `payment_transactions`.
- Process Stripe webhooks through `payment_webhook_events` with a unique `event_id` to prevent duplicate handling.
- Update both `payment_transactions` and `bookings` atomically when webhook events are processed.

This design avoids dangling transactions and allows the system to recover booking state even when the synchronous API call or network response fails.

### External API Efficiency

- Only persist the minimum Google Places response fields needed for the booking record and audit trail.
- Cache short-lived branch resolution inputs when allowed by provider terms.
- Never store raw location payloads longer than necessary.
- Prefer using `google_place_id` and derived coordinates over retaining full third-party responses.

## Seed Data

`node ace db:seed` creates:

- a demo user: `demo@geopay.test` / `Password123!`
- two pricing profiles with progressive distance tiers
- three active branches for Central Jakarta, South Jakarta, and BSD

## Testing Strategy

- Use `mock:*` place IDs to avoid Google Places cost during development.
- Use the simulation endpoints to exercise payment recovery and idempotent synchronization without real Stripe webhooks.
- Switch `PAYMENT_PROVIDER_MODE` to `stripe` only after setting Stripe credentials.

## Test Coverage

- Functional tests cover booking creation, idempotent booking reuse, and payment success synchronization.
- Run them with `npm test`.
