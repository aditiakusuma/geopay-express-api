import Branch from '#models/branch'
import PricingProfile from '#models/pricing_profile'
import PricingTier from '#models/pricing_tier'
import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await User.firstOrCreate(
      { email: 'demo@geopay.test' },
      {
        email: 'demo@geopay.test',
        fullName: 'GeoPay Demo User',
        password: 'Password123!',
      }
    )

    const metroProfile = await PricingProfile.firstOrCreate(
      { name: 'Metro Core' },
      {
        currency: 'IDR',
        isActive: true,
      }
    )

    const suburbanProfile = await PricingProfile.firstOrCreate(
      { name: 'Suburban Extended' },
      {
        currency: 'IDR',
        isActive: true,
      }
    )

    await this.syncPricingTiers(metroProfile.id, [
      {
        endDistanceMeters: 5000,
        flatFeeAmount: 12000,
        minimumChargeAmount: 12000,
        perKmFeeAmount: 0,
        sequence: 1,
        startDistanceMeters: 0,
      },
      {
        endDistanceMeters: 15000,
        flatFeeAmount: 0,
        minimumChargeAmount: 0,
        perKmFeeAmount: 3500,
        sequence: 2,
        startDistanceMeters: 5000,
      },
      {
        endDistanceMeters: null,
        flatFeeAmount: 0,
        minimumChargeAmount: 0,
        perKmFeeAmount: 5000,
        sequence: 3,
        startDistanceMeters: 15000,
      },
    ])

    await this.syncPricingTiers(suburbanProfile.id, [
      {
        endDistanceMeters: 7000,
        flatFeeAmount: 15000,
        minimumChargeAmount: 15000,
        perKmFeeAmount: 0,
        sequence: 1,
        startDistanceMeters: 0,
      },
      {
        endDistanceMeters: 20000,
        flatFeeAmount: 0,
        minimumChargeAmount: 0,
        perKmFeeAmount: 4000,
        sequence: 2,
        startDistanceMeters: 7000,
      },
      {
        endDistanceMeters: null,
        flatFeeAmount: 0,
        minimumChargeAmount: 0,
        perKmFeeAmount: 5500,
        sequence: 3,
        startDistanceMeters: 20000,
      },
    ])

    await this.syncBranch({
      code: 'JKT-CENTRAL',
      latitude: -6.1753924,
      longitude: 106.8271528,
      name: 'Central Jakarta Branch',
      pricingProfileId: metroProfile.id,
      serviceRadiusMeters: 12000,
    })

    await this.syncBranch({
      code: 'JKT-SOUTH',
      latitude: -6.2446691,
      longitude: 106.8001232,
      name: 'South Jakarta Branch',
      pricingProfileId: metroProfile.id,
      serviceRadiusMeters: 15000,
    })

    await this.syncBranch({
      code: 'TGR-BSD',
      latitude: -6.3015437,
      longitude: 106.6520896,
      name: 'BSD Branch',
      pricingProfileId: suburbanProfile.id,
      serviceRadiusMeters: 18000,
    })
  }

  private async syncBranch(input: {
    code: string
    latitude: number
    longitude: number
    name: string
    pricingProfileId: number
    serviceRadiusMeters: number
  }) {
    await Branch.updateOrCreate(
      { code: input.code },
      {
        ...input,
        isActive: true,
      }
    )
  }

  private async syncPricingTiers(
    pricingProfileId: number,
    tiers: Array<{
      endDistanceMeters: number | null
      flatFeeAmount: number
      minimumChargeAmount: number
      perKmFeeAmount: number
      sequence: number
      startDistanceMeters: number
    }>
  ) {
    for (const tier of tiers) {
      await PricingTier.updateOrCreate(
        { pricingProfileId, sequence: tier.sequence },
        {
          ...tier,
          pricingProfileId,
        }
      )
    }
  }
}