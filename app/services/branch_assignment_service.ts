import Branch from '#models/branch'

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

function haversineDistanceMeters(
  originLatitude: number,
  originLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number
) {
  const earthRadiusMeters = 6371000
  const latitudeDelta = toRadians(destinationLatitude - originLatitude)
  const longitudeDelta = toRadians(destinationLongitude - originLongitude)

  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(originLatitude)) *
      Math.cos(toRadians(destinationLatitude)) *
      Math.sin(longitudeDelta / 2) ** 2

  return Math.round(2 * earthRadiusMeters * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

export default class BranchAssignmentService {
  async assign(latitude: number, longitude: number) {
    const branches = await Branch.query().where('is_active', true).preload('pricingProfile')

    const matchedBranches = branches
      .map((branch) => {
        const distanceMeters = haversineDistanceMeters(
          Number(branch.latitude),
          Number(branch.longitude),
          latitude,
          longitude
        )

        return {
          branch,
          distanceMeters,
          withinRadius: distanceMeters <= branch.serviceRadiusMeters,
        }
      })
      .filter((candidate) => candidate.withinRadius)
      .sort((left, right) => left.distanceMeters - right.distanceMeters)

    const selected = matchedBranches.at(0)
    if (!selected) {
      throw new Error('Destination is outside the service radius of all active branches')
    }

    return selected
  }
}