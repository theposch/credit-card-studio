import * as THREE from 'three'

export interface SceneRefs {
  cardMesh: React.RefObject<THREE.Mesh>
  camera: React.RefObject<THREE.PerspectiveCamera>
  scene: React.RefObject<THREE.Scene>
}

export interface CameraState {
  position: [number, number, number]
  target: [number, number, number]
  fov: number
}
