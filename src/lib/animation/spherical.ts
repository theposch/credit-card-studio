/**
 * Spherical ↔ Cartesian conversions for ViewportSnapshot
 *
 * OrbitControls convention:
 * - orbitAzimuth (theta) = atan2(camera.x - target.x, camera.z - target.z)
 * - orbitPolar (phi) = acos((camera.y - target.y) / distance), 0=top, PI/2=equator, PI=bottom
 */

import type { ViewportSnapshot } from '@/types/animation'

/** Convert camera position + target to spherical snapshot fields */
export function cartesianToSpherical(
  cameraPosition: [number, number, number],
  cameraTarget: [number, number, number],
  cameraFov: number,
  cardRotation: [number, number, number]
): ViewportSnapshot {
  const dx = cameraPosition[0] - cameraTarget[0]
  const dy = cameraPosition[1] - cameraTarget[1]
  const dz = cameraPosition[2] - cameraTarget[2]
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  const orbitDistance = distance
  const orbitAzimuth = Math.atan2(dx, dz)
  const orbitPolar =
    distance === 0 ? Math.PI / 2 : Math.acos(Math.max(-1, Math.min(1, dy / distance)))
  return {
    orbitDistance,
    orbitAzimuth,
    orbitPolar,
    orbitTarget: [...cameraTarget],
    cameraFov,
    cardRotation,
  }
}

/** Convert spherical snapshot to camera position (target + FOV + cardRotation unchanged) */
export function sphericalToCartesian(snapshot: ViewportSnapshot): {
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  cameraFov: number
  cardRotation: [number, number, number]
} {
  const { orbitDistance, orbitAzimuth, orbitPolar, orbitTarget, cameraFov, cardRotation } = snapshot
  const sinPhi = Math.sin(orbitPolar)
  const cosPhi = Math.cos(orbitPolar)
  const sinTheta = Math.sin(orbitAzimuth)
  const cosTheta = Math.cos(orbitAzimuth)
  const cameraPosition: [number, number, number] = [
    orbitTarget[0] + orbitDistance * sinPhi * sinTheta,
    orbitTarget[1] + orbitDistance * cosPhi,
    orbitTarget[2] + orbitDistance * sinPhi * cosTheta,
  ]
  return {
    cameraPosition,
    cameraTarget: [...orbitTarget],
    cameraFov,
    cardRotation,
  }
}
