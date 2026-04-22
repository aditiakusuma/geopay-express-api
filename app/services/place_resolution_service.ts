import type { ResolvedPlace } from '#types/booking'
import env from '#start/env'

const mockPlaces: Record<string, ResolvedPlace> = {
  'mock:central-jakarta': {
    placeId: 'mock:central-jakarta',
    address: 'Monas, Central Jakarta, Indonesia',
    latitude: -6.1753924,
    longitude: 106.8271528,
  },
  'mock:south-jakarta': {
    placeId: 'mock:south-jakarta',
    address: 'Blok M, South Jakarta, Indonesia',
    latitude: -6.2446691,
    longitude: 106.8001232,
  },
  'mock:tangerang': {
    placeId: 'mock:tangerang',
    address: 'BSD City, Tangerang, Indonesia',
    latitude: -6.3015437,
    longitude: 106.6520896,
  },
  'mock:kebumen': {
    placeId: 'mock:kebumen',
    address: 'Kebumen, Central Java, Indonesia',
    latitude: -7.677079,
    longitude: 109.668239,
  },
}

export default class PlaceResolutionService {
  async resolve(googlePlaceId: string): Promise<ResolvedPlace> {
    if (googlePlaceId.startsWith('mock:')) {
      const mockPlace = mockPlaces[googlePlaceId]
      if (!mockPlace) {
        throw new Error(`Unsupported mock google_place_id: ${googlePlaceId}`)
      }

      return mockPlace
    }

    const apiKey = env.get('GOOGLE_PLACES_API_KEY')
    if (!apiKey) {
      throw new Error('GOOGLE_PLACES_API_KEY is required for non-mock google_place_id values')
    }

    const url = new URL(`https://places.googleapis.com/v1/places/${googlePlaceId}`)
    url.searchParams.set('fields', 'id,formattedAddress,location')

    const response = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': apiKey,
      },
    })

    if (!response.ok) {
      throw new Error(`Google Places lookup failed with status ${response.status}`)
    }

    const payload = (await response.json()) as {
      formattedAddress?: string
      id?: string
      location?: { latitude?: number; longitude?: number }
    }

    if (
      !payload.id ||
      !payload.formattedAddress ||
      payload.location?.latitude === undefined ||
      payload.location?.longitude === undefined
    ) {
      throw new Error('Google Places response is missing required destination fields')
    }

    return {
      address: payload.formattedAddress,
      latitude: payload.location.latitude,
      longitude: payload.location.longitude,
      placeId: payload.id,
    }
  }
}