import React from 'react'
import { Environment } from './Environment'
import { CreditCard } from './CreditCard'
import { Lights } from './Lights'
import { PostProcessing } from './PostProcessing'
import * as THREE from 'three'

interface SceneProps {
  cardMeshRef?: React.RefObject<THREE.Mesh>
  cardGroupRef?: React.RefObject<THREE.Group>
}

/**
 * Main 3D scene container
 * Orchestrates environment, lights, card, and post-processing effects
 */
export function Scene({ cardMeshRef, cardGroupRef }: SceneProps) {
  return (
    <>
      <Environment />
      <Lights />
      <CreditCard meshRef={cardMeshRef} groupRef={cardGroupRef} />
      
      {/* Post-processing effects (SSAO, Bloom, SMAA) */}
      <PostProcessing />
    </>
  )
}
