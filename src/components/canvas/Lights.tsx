import { useSceneStore } from '@/stores'

/**
 * Dynamic Lighting System
 * 
 * Reads lights from sceneStore and renders them based on type.
 * Supports:
 * - Ambient lights
 * - Directional lights (with shadows)
 * - Point lights
 * - Spot lights
 * 
 * All lights are controllable via sceneStore actions:
 * - setLightIntensity(lightId, intensity)
 * - toggleLightEnabled(lightId)
 * 
 * Default setup: 3-point lighting (key, fill, rim) + ambient
 */
export function Lights() {
  const { lights } = useSceneStore()
  
  return (
    <>
      {Object.values(lights).map((light) => {
        // Skip disabled lights
        if (!light.enabled) return null
        
        // Render based on light type
        switch (light.type) {
          case 'ambient':
            return (
              <ambientLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
              />
            )
          
          case 'directional':
            return (
              <directionalLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
                position={light.position}
                castShadow={light.castShadow}
                shadow-mapSize={light.shadowMapSize}
                shadow-bias={light.shadowBias}
                shadow-normalBias={light.shadowNormalBias}
                shadow-camera-near={light.shadowCameraNear}
                shadow-camera-far={light.shadowCameraFar}
              />
            )
          
          case 'point':
            return (
              <pointLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
                position={light.position}
              />
            )
          
          case 'spot':
            return (
              <spotLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
                position={light.position}
                angle={light.angle}
                penumbra={light.penumbra}
              />
            )
          
          default:
            return null
        }
      })}
    </>
  )
}
