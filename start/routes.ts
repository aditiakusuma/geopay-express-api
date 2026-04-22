/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router
  .group(() => {
    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessToken, 'store'])
        router.post('logout', [controllers.AccessToken, 'destroy']).use(middleware.auth())
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('/profile', [controllers.Profile, 'show'])
        router.post('/bookings', [controllers.Bookings, 'store'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())

    router.post('/bookings', [controllers.Bookings, 'store']).use(middleware.auth())
    router.post('/webhooks/stripe', [controllers.StripeWebhooks, 'handle'])

    router
      .group(() => {
        router.post('/simulate-payment-success', [controllers.TestPayments, 'simulateSuccess'])
        router.post('/simulate-payment-failed', [controllers.TestPayments, 'simulateFailed'])
      })
      .prefix('test')
      .use(middleware.auth())
  })
  .prefix('/api/v1')
