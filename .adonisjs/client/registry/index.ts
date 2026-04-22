/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'auth.new_account.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/signup',
    tokens: [{"old":"/api/v1/auth/signup","type":0,"val":"api","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"signup","end":""}],
    types: placeholder as Registry['auth.new_account.store']['types'],
  },
  'auth.access_token.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [{"old":"/api/v1/auth/login","type":0,"val":"api","end":""},{"old":"/api/v1/auth/login","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/login","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['auth.access_token.store']['types'],
  },
  'auth.access_token.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/auth/logout',
    tokens: [{"old":"/api/v1/auth/logout","type":0,"val":"api","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['auth.access_token.destroy']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [{"old":"/api/v1/account/profile","type":0,"val":"api","end":""},{"old":"/api/v1/account/profile","type":0,"val":"v1","end":""},{"old":"/api/v1/account/profile","type":0,"val":"account","end":""},{"old":"/api/v1/account/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.bookings.store': {
    methods: ["POST"],
    pattern: '/api/v1/account/bookings',
    tokens: [{"old":"/api/v1/account/bookings","type":0,"val":"api","end":""},{"old":"/api/v1/account/bookings","type":0,"val":"v1","end":""},{"old":"/api/v1/account/bookings","type":0,"val":"account","end":""},{"old":"/api/v1/account/bookings","type":0,"val":"bookings","end":""}],
    types: placeholder as Registry['profile.bookings.store']['types'],
  },
  'bookings.store': {
    methods: ["POST"],
    pattern: '/api/v1/bookings',
    tokens: [{"old":"/api/v1/bookings","type":0,"val":"api","end":""},{"old":"/api/v1/bookings","type":0,"val":"v1","end":""},{"old":"/api/v1/bookings","type":0,"val":"bookings","end":""}],
    types: placeholder as Registry['bookings.store']['types'],
  },
  'stripe_webhooks': {
    methods: ["POST"],
    pattern: '/api/v1/webhooks/stripe',
    tokens: [{"old":"/api/v1/webhooks/stripe","type":0,"val":"api","end":""},{"old":"/api/v1/webhooks/stripe","type":0,"val":"v1","end":""},{"old":"/api/v1/webhooks/stripe","type":0,"val":"webhooks","end":""},{"old":"/api/v1/webhooks/stripe","type":0,"val":"stripe","end":""}],
    types: placeholder as Registry['stripe_webhooks']['types'],
  },
  'test_payments.simulate_success': {
    methods: ["POST"],
    pattern: '/api/v1/test/simulate-payment-success',
    tokens: [{"old":"/api/v1/test/simulate-payment-success","type":0,"val":"api","end":""},{"old":"/api/v1/test/simulate-payment-success","type":0,"val":"v1","end":""},{"old":"/api/v1/test/simulate-payment-success","type":0,"val":"test","end":""},{"old":"/api/v1/test/simulate-payment-success","type":0,"val":"simulate-payment-success","end":""}],
    types: placeholder as Registry['test_payments.simulate_success']['types'],
  },
  'test_payments.simulate_failed': {
    methods: ["POST"],
    pattern: '/api/v1/test/simulate-payment-failed',
    tokens: [{"old":"/api/v1/test/simulate-payment-failed","type":0,"val":"api","end":""},{"old":"/api/v1/test/simulate-payment-failed","type":0,"val":"v1","end":""},{"old":"/api/v1/test/simulate-payment-failed","type":0,"val":"test","end":""},{"old":"/api/v1/test/simulate-payment-failed","type":0,"val":"simulate-payment-failed","end":""}],
    types: placeholder as Registry['test_payments.simulate_failed']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
