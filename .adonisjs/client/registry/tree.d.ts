/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessToken: {
      store: typeof routes['auth.access_token.store']
      destroy: typeof routes['auth.access_token.destroy']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    bookings: {
      store: typeof routes['profile.bookings.store']
    }
  }
  bookings: {
    store: typeof routes['bookings.store']
  }
  stripeWebhooks: typeof routes['stripe_webhooks']
  testPayments: {
    simulateSuccess: typeof routes['test_payments.simulate_success']
    simulateFailed: typeof routes['test_payments.simulate_failed']
  }
}
