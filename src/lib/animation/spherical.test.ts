import { describe, it, expect } from 'vitest'
import { cartesianToSpherical, sphericalToCartesian } from './spherical'

function expectTuple3Close(
  actual: [number, number, number],
  expected: [number, number, number],
  precision = 10
) {
  expect(actual[0]).toBeCloseTo(expected[0], precision)
  expect(actual[1]).toBeCloseTo(expected[1], precision)
  expect(actual[2]).toBeCloseTo(expected[2], precision)
}

describe('cartesianToSpherical / sphericalToCartesian round-trip', () => {
  it('preserves camera on Z-axis looking at origin', () => {
    const pos: [number, number, number] = [0, 0, 12]
    const target: [number, number, number] = [0, 0, 0]
    const fov = 45
    const cardRot: [number, number, number] = [0, 0, 0]

    const spherical = cartesianToSpherical(pos, target, fov, cardRot)
    const result = sphericalToCartesian(spherical)

    expectTuple3Close(result.cameraPosition, pos)
    expectTuple3Close(result.cameraTarget, target)
    expect(result.cameraFov).toBe(fov)
    expectTuple3Close(result.cardRotation, cardRot)
  })

  it('preserves arbitrary camera position with offset target', () => {
    const pos: [number, number, number] = [5, 3, -10]
    const target: [number, number, number] = [1, 2, 3]
    const fov = 50
    const cardRot: [number, number, number] = [0, Math.PI / 4, 0]

    const spherical = cartesianToSpherical(pos, target, fov, cardRot)
    const result = sphericalToCartesian(spherical)

    expectTuple3Close(result.cameraPosition, pos)
    expectTuple3Close(result.cameraTarget, target)
    expect(result.cameraFov).toBe(fov)
    expectTuple3Close(result.cardRotation, cardRot)
  })

  it('preserves camera directly above target (north pole, phi=0)', () => {
    const pos: [number, number, number] = [0, 10, 0]
    const target: [number, number, number] = [0, 0, 0]
    const fov = 60
    const cardRot: [number, number, number] = [0, 0, 0]

    const spherical = cartesianToSpherical(pos, target, fov, cardRot)
    expect(spherical.orbitPolar).toBeCloseTo(0, 10)
    expect(spherical.orbitDistance).toBeCloseTo(10, 10)

    const result = sphericalToCartesian(spherical)
    expectTuple3Close(result.cameraPosition, pos)
  })

  it('preserves camera on negative X-axis', () => {
    const pos: [number, number, number] = [-8, 0, 0]
    const target: [number, number, number] = [0, 0, 0]
    const fov = 45
    const cardRot: [number, number, number] = [0, Math.PI, 0]

    const spherical = cartesianToSpherical(pos, target, fov, cardRot)
    const result = sphericalToCartesian(spherical)

    expectTuple3Close(result.cameraPosition, pos)
    expectTuple3Close(result.cameraTarget, target)
  })

  it('handles distance zero gracefully', () => {
    const pos: [number, number, number] = [0, 0, 0]
    const target: [number, number, number] = [0, 0, 0]

    const spherical = cartesianToSpherical(pos, target, 45, [0, 0, 0])
    expect(spherical.orbitDistance).toBe(0)
    expect(spherical.orbitPolar).toBeCloseTo(Math.PI / 2, 10)

    const result = sphericalToCartesian(spherical)
    expectTuple3Close(result.cameraPosition, [0, 0, 0])
  })
})

describe('cartesianToSpherical', () => {
  it('computes correct spherical values for equator Z-axis camera', () => {
    const snap = cartesianToSpherical([0, 0, 12], [0, 0, 0], 45, [0, 0, 0])
    expect(snap.orbitDistance).toBeCloseTo(12, 10)
    expect(snap.orbitAzimuth).toBeCloseTo(0, 10)
    expect(snap.orbitPolar).toBeCloseTo(Math.PI / 2, 10)
  })

  it('computes correct azimuth for X-axis camera', () => {
    const snap = cartesianToSpherical([12, 0, 0], [0, 0, 0], 45, [0, 0, 0])
    expect(snap.orbitAzimuth).toBeCloseTo(Math.PI / 2, 10)
  })

  it('computes correct azimuth for negative Z-axis camera', () => {
    const snap = cartesianToSpherical([0, 0, -12], [0, 0, 0], 45, [0, 0, 0])
    expect(snap.orbitAzimuth).toBeCloseTo(Math.PI, 10)
  })
})
