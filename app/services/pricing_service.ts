import PricingProfile from '#models/pricing_profile'
import PricingTier from '#models/pricing_tier'
import type { CalculatedPricing, PricingBreakdownLine } from '#types/booking'

function calculateTierVariableFee(distanceMetersInTier: number, perKmFeeAmount: number) {
  if (distanceMetersInTier <= 0 || perKmFeeAmount <= 0) {
    return 0
  }

  return Math.ceil((distanceMetersInTier * perKmFeeAmount) / 1000)
}

export default class PricingService {
  async calculate(pricingProfileId: number, distanceMeters: number): Promise<CalculatedPricing> {
    const pricingProfile = await PricingProfile.findOrFail(pricingProfileId)
    const tiers = await PricingTier.query()
      .where('pricing_profile_id', pricingProfileId)
      .orderBy('sequence', 'asc')

    if (!tiers.length) {
      throw new Error('No pricing tiers configured for the selected branch pricing profile')
    }

    const breakdown = tiers
      .map((tier) => this.calculateTierLine(tier, distanceMeters))
      .filter((line): line is PricingBreakdownLine => line !== null)

    if (!breakdown.length) {
      throw new Error('Unable to calculate pricing for the requested distance')
    }

    const subtotalAmount = breakdown.reduce((sum, line) => sum + line.lineTotalAmount, 0)

    return {
      breakdown,
      currency: pricingProfile.currency,
      subtotalAmount,
      totalAmount: subtotalAmount,
    }
  }

  private calculateTierLine(tier: PricingTier, distanceMeters: number): PricingBreakdownLine | null {
    const tierStart = tier.startDistanceMeters
    const tierEnd = tier.endDistanceMeters ?? Number.MAX_SAFE_INTEGER
    const cappedDistance = Math.min(distanceMeters, tierEnd)
    const distanceMetersInTier = Math.max(0, cappedDistance - tierStart)
    const appliesBaseTierAtOrigin =
      distanceMeters === 0 && tierStart === 0 && (tier.flatFeeAmount > 0 || (tier.minimumChargeAmount ?? 0) > 0)

    if (distanceMetersInTier <= 0 && !appliesBaseTierAtOrigin) {
      return null
    }

    const variableFee = calculateTierVariableFee(distanceMetersInTier, tier.perKmFeeAmount)
    const lineTotalAmount = Math.max(
      tier.flatFeeAmount + variableFee,
      tier.minimumChargeAmount ?? 0
    )

    return {
      distanceMetersInTier,
      flatFeeAmount: tier.flatFeeAmount,
      lineTotalAmount,
      perKmFeeAmount: tier.perKmFeeAmount,
      tierId: tier.id,
    }
  }
}