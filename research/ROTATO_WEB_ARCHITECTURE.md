# Browser-Based 3D Mockup Generator - Architecture Plan
## Building Rotato for the Web with WebGL/Three.js

**Based on:** Rotato macOS App Teardown Analysis  
**Target Platform:** Modern Browsers (Chrome 120+, Safari 17+, Firefox 120+)  
**Core Technology:** Three.js + WebGL2  
**Architecture:** Progressive Web App (PWA)  
**Document Version:** 1.0  
**Created:** February 10, 2026

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Technology Stack Mapping](#2-technology-stack-mapping)
3. [Core Architecture](#3-core-architecture)
4. [3D Rendering System](#4-3d-rendering-system)
5. [Animation Engine](#5-animation-engine)
6. [File Formats & Data Model](#6-file-formats--data-model)
7. [Export Pipeline](#7-export-pipeline)
8. [Device Library System](#8-device-library-system)
9. [UI/UX Architecture](#9-uiux-architecture)
10. [Integration System](#10-integration-system)
11. [Performance Optimization](#11-performance-optimization)
12. [Cloud Infrastructure](#12-cloud-infrastructure)
13. [Challenges & Solutions](#13-challenges--solutions)
14. [Implementation Roadmap](#14-implementation-roadmap)
15. [Technical Specifications](#15-technical-specifications)

---

## 1. Executive Summary

This document outlines a comprehensive architecture for building a browser-based 3D device mockup generator inspired by Rotato. The web version leverages modern browser APIs and WebGL/Three.js to deliver near-native performance while maintaining cross-platform accessibility.

### Key Design Goals

1. **Native-like Performance** - 60fps 3D rendering with WebGL2
2. **Zero Installation** - Run directly in browser, PWA for offline support
3. **Cross-Platform** - Windows, macOS, Linux, ChromeOS
4. **Cloud-First** - Real-time collaboration, cloud saves
5. **Extensible** - Plugin system for integrations
6. **Professional Quality** - 4K+ export with realistic materials

### Strategic Advantages Over Native

- **Instant Access:** No download/install friction
- **Cross-Platform:** Works everywhere modern browsers run
- **Collaborative:** Real-time multi-user editing
- **Web Integrations:** Seamless Figma/Sketch plugin architecture
- **Lower Distribution Costs:** No app store fees or approval process
- **Faster Updates:** Deploy instantly without user action

---

## 2. Technology Stack Mapping

### Native macOS → Web Technology Translation

| Native (Rotato) | Web Equivalent | Library/API | Purpose |
|----------------|----------------|-------------|---------|
| **3D Rendering** |
| SceneKit | Three.js | `three@0.162.0` | 3D scene graph |
| Metal Shaders | WebGL2/GLSL | Native WebGL2 | GPU shaders |
| MetalPerformanceShaders | Custom shaders | Three.js materials | Post-processing |
| ModelIO | glTF/GLB loader | `@gltf-transform/core` | 3D model I/O |
| USDZ | glTF 2.0 | `three/examples/jsm/loaders/GLTFLoader` | 3D interchange |
| **Media Processing** |
| AVFoundation | WebCodecs API | Native browser API | Video encoding |
| CoreImage | PixiJS filters | `pixi.js@8.0` | Image processing |
| VideoToolbox | MediaRecorder | Native browser API | Video capture |
| **Animation** |
| Core Animation | GSAP/Anime.js | `gsap@3.12` | Tweening engine |
| Custom Interpolation | Bezier.js | `bezier-easing@2.1` | Easing functions |
| **UI Framework** |
| AppKit/SwiftUI | React + Tailwind | `react@18.2`, `tailwindcss@3.4` | Component system |
| Cocoa Bindings | Zustand/Jotai | `zustand@4.5` | State management |
| **Data Persistence** |
| NSDocument/Binary Plist | IndexedDB + MessagePack | `dexie@3.2`, `msgpack@2.8` | Local storage |
| SQLite | IndexedDB | `dexie@3.2` | Structured queries |
| **Networking** |
| URLSession | Fetch API | Native browser API | HTTP requests |
| AWS SDK Swift | AWS Amplify | `aws-amplify@6.0` | Cloud services |
| WebSocket | Socket.io | `socket.io-client@4.6` | Real-time sync |
| **File System** |
| FileManager | File System Access API | Native browser API | File operations |
| Drag & Drop | HTML5 Drag & Drop | Native browser API | File import |
| **Payment** |
| Paddle SDK | Stripe.js | `@stripe/stripe-js@3.0` | Subscription billing |
| **Analytics** |
| Custom tracking | PostHog | `posthog-js@1.100` | Product analytics |
| **Error Tracking** |
| N/A | Sentry | `@sentry/browser@7.100` | Error monitoring |

### Core Tech Stack

```json
{
  "runtime": {
    "node": ">=20.0.0",
    "typescript": "^5.3.0",
    "target": "ES2022"
  },
  "framework": {
    "frontend": "React 18.2",
    "styling": "Tailwind CSS 3.4",
    "state": "Zustand 4.5",
    "routing": "TanStack Router 1.15"
  },
  "3d": {
    "renderer": "Three.js 0.162",
    "physics": "@react-three/rapier 1.2",
    "helpers": "@react-three/drei 9.96",
    "fiber": "@react-three/fiber 8.15",
    "postprocessing": "postprocessing 6.34"
  },
  "animation": {
    "tweening": "gsap 3.12",
    "timeline": "@gsap/react 2.1",
    "easing": "bezier-easing 2.1"
  },
  "media": {
    "video": "WebCodecs API (native)",
    "images": "sharp 0.33 (server)",
    "canvas": "OffscreenCanvas (native)"
  },
  "storage": {
    "local": "dexie 3.2",
    "cloud": "AWS Amplify 6.0",
    "format": "@msgpack/msgpack 2.8"
  },
  "build": {
    "bundler": "Vite 5.0",
    "compiler": "SWC",
    "pwa": "vite-plugin-pwa 0.17"
  }
}
```

---

## 3. Core Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser Client                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   React UI   │  │  Three.js    │  │   Workers    │     │
│  │   Layer      │◄─┤  WebGL2      │◄─┤   Threads    │     │
│  │              │  │  Renderer    │  │              │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
│         ┌──────────────────▼─────────────────┐              │
│         │     Application Core                │              │
│         ├──────────────────┬─────────────────┤              │
│         │  Scene Manager   │  State Manager  │              │
│         │  Animation Eng.  │  Event Bus      │              │
│         │  Asset Loader    │  Plugin System  │              │
│         └──────────────────┴─────────────────┘              │
│                            │                                 │
│         ┌──────────────────▼─────────────────┐              │
│         │      Storage Layer                  │              │
│         ├─────────────┬───────────┬──────────┤              │
│         │ IndexedDB   │  Memory   │ Service  │              │
│         │ (Dexie)     │  Cache    │  Worker  │              │
│         └─────────────┴───────────┴──────────┘              │
│                                                              │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       │ REST/GraphQL + WebSocket
                       │
┌──────────────────────▼───────────────────────────────────────┐
│                    Backend Services                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   API       │  │  Rendering  │  │   Asset     │        │
│  │   Server    │  │  Farm       │  │   CDN       │        │
│  │  (Node.js)  │  │  (Workers)  │  │  (S3/R2)    │        │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘        │
│         │                 │                 │                │
│  ┌──────▼─────────────────▼─────────────────▼──────┐       │
│  │              Database Layer                      │       │
│  ├──────────────┬───────────────┬──────────────────┤       │
│  │  PostgreSQL  │  Redis Cache  │  S3 Object Store │       │
│  │  (Projects)  │  (Sessions)   │  (Assets/Export) │       │
│  └──────────────┴───────────────┴──────────────────┘       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Application Layers

#### 1. Presentation Layer (React)
```typescript
// Component hierarchy
App
├── Canvas3DView          // Three.js WebGL canvas
├── InspectorPanel        // Right sidebar (props, animation)
├── DeviceLibrary         // Left sidebar (device picker)
├── Timeline              // Bottom panel (keyframe editor)
├── Toolbar               // Top bar (export, settings)
└── Modals                // Dialogs (export, templates)
```

#### 2. Domain Layer
```typescript
// Core business logic
- SceneManager            // 3D scene orchestration
- AnimationEngine         // Keyframe interpolation
- DeviceManager           // Device model registry
- ContentManager          // Screen content handling
- ExportManager           // Render queue & export
- PluginSystem            // Extension API
```

#### 3. Data Layer
```typescript
// State management & persistence
- ProjectStore (Zustand)  // Current project state
- DeviceStore             // Device library cache
- AssetsStore             // Uploaded images/videos
- HistoryStore            // Undo/redo stack
- SettingsStore           // User preferences
- IndexedDB (Dexie)       // Local persistence
```

#### 4. Service Layer
```typescript
// External integrations
- CloudSyncService        // Real-time collaboration
- AssetService            // CDN asset loading
- ExportService           // Server-side rendering
- AnalyticsService        // Usage tracking
- AuthService             // User authentication
```

---

## 4. 3D Rendering System

### Three.js Scene Architecture

#### Scene Graph Structure
```typescript
interface SceneHierarchy {
  scene: THREE.Scene
  ├── environment: {
  │     background: THREE.Color | THREE.Texture
  │     lighting: THREE.Group {
  │       ├── ambientLight: THREE.AmbientLight
  │       ├── directionalLight: THREE.DirectionalLight (key)
  │       ├── directionalLight: THREE.DirectionalLight (fill)
  │       └── hemisphereLight: THREE.HemisphereLight
  │     }
  │     floor: THREE.Mesh (optional)
  │   }
  ├── devices: THREE.Group {
  │     forEach device: THREE.Group {
  │       ├── chassis: THREE.Group {
  │       │     ├── body: THREE.Mesh (PBR materials)
  │       │     ├── bezel: THREE.Mesh
  │       │     ├── glass: THREE.Mesh (transparent)
  │       │     └── lid: THREE.Group (for laptops)
  │       │   }
  │       └── screen: THREE.Group {
  │             ├── content: THREE.Mesh (VideoTexture/ImageTexture)
  │             ├── reflection: THREE.Mesh (custom shader)
  │             └── labels: THREE.Group {
  │                   forEach label: THREE.Sprite
  │                 }
  │           }
  │     }
  │   }
  ├── camera: THREE.PerspectiveCamera
  └── helpers: THREE.Group (debug mode)
}
```

#### Material System

**Physical-Based Rendering (PBR)**
```typescript
// Device materials using Three.js PBR workflow
const materials = {
  aluminum: new THREE.MeshStandardMaterial({
    metalness: 0.9,
    roughness: 0.2,
    color: 0xc0c0c0,
    envMapIntensity: 1.0,
    normalMap: aluminumNormalTexture,
    metalnessMap: aluminumMetalnessTexture
  }),
  
  glass: new THREE.MeshPhysicalMaterial({
    metalness: 0.0,
    roughness: 0.0,
    transmission: 0.95,
    thickness: 0.5,
    ior: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  }),
  
  screen: new THREE.MeshStandardMaterial({
    map: screenTexture,         // User content
    emissive: 0xffffff,
    emissiveMap: screenTexture,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.0
  }),
  
  plastic: new THREE.MeshStandardMaterial({
    metalness: 0.0,
    roughness: 0.4,
    color: 0x2c2c2c
  })
}
```

**Custom Shaders (Screen Reflection)**
```glsl
// Fragment shader for screen reflections
uniform sampler2D tContent;
uniform sampler2D tReflection;
uniform float uReflectionIntensity;
uniform vec3 uLightPosition;

void main() {
  vec2 uv = vUv;
  
  // Sample base content
  vec4 content = texture2D(tContent, uv);
  
  // Calculate reflection based on view angle
  vec3 viewDir = normalize(vViewPosition);
  vec3 normal = normalize(vNormal);
  float fresnel = pow(1.0 - dot(viewDir, normal), 3.0);
  
  // Sample environment reflection
  vec2 reflectUv = vUv + vNormal.xy * 0.05;
  vec4 reflection = texture2D(tReflection, reflectUv);
  
  // Blend content with reflection
  vec4 final = mix(content, reflection, fresnel * uReflectionIntensity);
  
  gl_FragColor = final;
}
```

### Renderer Configuration

```typescript
// WebGL2 renderer setup
const renderer = new THREE.WebGLRenderer({
  canvas: canvasElement,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true, // For screenshots
  logarithmicDepthBuffer: true // Better depth precision
});

// Settings for quality
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(width, height);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Post-processing (for high-quality exports)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(/* ... */));
composer.addPass(new SSAOPass(scene, camera));
composer.addPass(new FXAAPass());
```

### Device Model Format

**glTF 2.0 - Universal 3D Format**
```typescript
// Device model structure (.glb binary format)
interface DeviceModel {
  metadata: {
    name: string;              // "iPhone 15 Pro"
    category: 'phone' | 'tablet' | 'laptop' | 'desktop' | 'watch';
    aspectRatio: number;       // Screen aspect ratio
    screenSize: { width: number; height: number }; // Pixels
    physicalSize: { width: number; height: number; depth: number }; // mm
    releaseYear: number;
  };
  
  meshes: {
    body: THREE.Mesh;          // Main chassis
    screen: THREE.Mesh;        // Screen plane (UV-mapped for content)
    bezel: THREE.Mesh;
    camera: THREE.Mesh;        // Camera notch/island
    buttons: THREE.Mesh[];
    lid?: THREE.Mesh;          // For laptops
  };
  
  materials: {
    [key: string]: THREE.Material;
  };
  
  animations?: {
    lid?: THREE.AnimationClip; // Laptop lid open/close
    fold?: THREE.AnimationClip; // Foldable phone
  };
  
  screenUV: {                  // UV coordinates for screen mesh
    min: THREE.Vector2;
    max: THREE.Vector2;
  };
}
```

**Model Optimization**
- **Draco Compression:** Reduce model size by 60-80%
- **Texture Atlasing:** Combine textures to reduce draw calls
- **LOD System:** Multiple quality levels for performance
- **Instance Rendering:** Efficient multi-device scenes

```typescript
// Load and cache device models
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

// Load model with progress
async function loadDeviceModel(deviceId: string): Promise<DeviceModel> {
  const url = `${CDN_URL}/devices/${deviceId}.glb`;
  const gltf = await gltfLoader.loadAsync(url, (progress) => {
    console.log(`Loading: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
  });
  
  return parseDeviceModel(gltf);
}
```

---

## 5. Animation Engine

### Keyframe System

**Data Structure**
```typescript
// Keyframe format (JSON, compatible with serialization)
interface Keyframe {
  time: number;              // Seconds from start
  duration: number;          // Total animation duration
  
  // Camera
  camera: {
    position: Vector3;       // [x, y, z]
    rotation: Euler;         // [x, y, z] Euler angles
    fov: number;             // Field of view
    focusDistance?: number;  // Depth of field focus
  };
  
  // Each device in scene
  devices: {
    [deviceId: string]: {
      position: Vector3;
      rotation: Euler;
      scale: Vector3;
      
      // Device-specific properties
      lidOpenness?: number;        // 0-1 (laptops)
      screenBrightness?: number;   // 0-1
      
      // Screen content
      content: {
        position: Vector2;         // Pan within screen
        scale: number;             // Zoom level
        rotation: number;          // Rotation angle
      };
      
      // Labels
      labels: {
        [labelId: string]: {
          text: string;
          position: Vector3;
          opacity: number;
          scale: number;
        };
      };
    };
  };
  
  // Environment
  environment: {
    background: string;      // Color or image URL
    lightIntensity: number;
  };
  
  // Easing function
  easing: EasingFunction;    // 'linear', 'easeInOut', custom bezier
}

type EasingFunction = 
  | 'linear'
  | 'easeIn' | 'easeOut' | 'easeInOut'
  | 'easeInQuad' | 'easeOutQuad' | 'easeInOutQuad'
  | 'easeInCubic' | 'easeOutCubic' | 'easeInOutCubic'
  | 'easeInQuart' | 'easeOutQuart' | 'easeInOutQuart'
  | `cubic-bezier(${number},${number},${number},${number})`;
```

**Animation Timeline**
```typescript
// Timeline with multiple keyframes
interface AnimationTimeline {
  id: string;
  name: string;
  keyframes: Keyframe[];     // Sorted by time
  totalDuration: number;     // Auto-calculated
  fps: number;               // Target frame rate (30, 60, 120)
  loop: boolean;
  loopDelay?: number;        // Seconds between loops
}

// Built-in animation presets (matching Rotato's 11 presets)
const PRESET_ANIMATIONS = {
  'top-turn': topTurnKeyframes,
  'bottom-turn': bottomTurnKeyframes,
  'flip-in': flipInKeyframes,
  'flip-up': flipUpKeyframes,
  'pan-across': panAcrossKeyframes,
  'hover': hoverKeyframes,
  'slide-in': slideInKeyframes,
  'dangle': dangleKeyframes,
  'hoist-down': hoistDownKeyframes,
  'edging': edgingKeyframes,
  'slide-in-alt': slideInAltKeyframes
};
```

### GSAP Integration

```typescript
import gsap from 'gsap';

class AnimationEngine {
  private timeline: gsap.core.Timeline;
  private scene: THREE.Scene;
  
  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.timeline = gsap.timeline({
      paused: true,
      onUpdate: () => this.render()
    });
  }
  
  // Load animation from keyframes
  loadAnimation(animation: AnimationTimeline) {
    this.timeline.clear();
    
    const sortedKeyframes = [...animation.keyframes].sort((a, b) => a.time - b.time);
    
    for (let i = 0; i < sortedKeyframes.length - 1; i++) {
      const current = sortedKeyframes[i];
      const next = sortedKeyframes[i + 1];
      const duration = next.time - current.time;
      
      // Animate camera
      this.timeline.to(this.scene.camera.position, {
        duration,
        x: next.camera.position.x,
        y: next.camera.position.y,
        z: next.camera.position.z,
        ease: this.parseEasing(next.easing)
      }, current.time);
      
      // Animate each device
      Object.entries(next.devices).forEach(([deviceId, deviceState]) => {
        const device = this.scene.getObjectByName(deviceId);
        if (!device) return;
        
        this.timeline.to(device.position, {
          duration,
          x: deviceState.position.x,
          y: deviceState.position.y,
          z: deviceState.position.z,
          ease: this.parseEasing(next.easing)
        }, current.time);
        
        this.timeline.to(device.rotation, {
          duration,
          x: deviceState.rotation.x,
          y: deviceState.rotation.y,
          z: deviceState.rotation.z,
          ease: this.parseEasing(next.easing)
        }, current.time);
      });
    }
    
    this.timeline.duration(animation.totalDuration);
  }
  
  // Playback controls
  play() { this.timeline.play(); }
  pause() { this.timeline.pause(); }
  seek(time: number) { this.timeline.seek(time); }
  
  // Real-time preview
  private render() {
    this.renderer.render(this.scene, this.camera);
  }
  
  // Parse easing functions
  private parseEasing(easing: EasingFunction): string {
    if (easing.startsWith('cubic-bezier')) {
      return easing; // GSAP supports cubic-bezier directly
    }
    return easing; // Use GSAP's built-in easings
  }
}
```

### Keyframe Editor UI

```typescript
// React component for timeline editor
interface TimelineEditorProps {
  animation: AnimationTimeline;
  onUpdate: (animation: AnimationTimeline) => void;
}

const TimelineEditor: React.FC<TimelineEditorProps> = ({ animation, onUpdate }) => {
  const [selectedKeyframe, setSelectedKeyframe] = useState<number>(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  
  return (
    <div className="timeline-editor">
      {/* Playhead & controls */}
      <div className="controls">
        <button onClick={() => setPlaying(!playing)}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
        <span>{formatTime(currentTime)} / {formatTime(animation.totalDuration)}</span>
      </div>
      
      {/* Timeline ruler */}
      <div className="ruler">
        {/* Time markers every second */}
      </div>
      
      {/* Keyframe markers */}
      <div className="keyframes">
        {animation.keyframes.map((kf, index) => (
          <div
            key={index}
            className="keyframe-marker"
            style={{ left: `${(kf.time / animation.totalDuration) * 100}%` }}
            onClick={() => setSelectedKeyframe(index)}
          />
        ))}
      </div>
      
      {/* Property tracks */}
      <div className="tracks">
        <Track label="Camera Position" property="camera.position" />
        <Track label="Camera Rotation" property="camera.rotation" />
        <Track label="Device Position" property="devices.*.position" />
        <Track label="Device Rotation" property="devices.*.rotation" />
      </div>
    </div>
  );
};
```

---

## 6. File Formats & Data Model

### Project File Format

**Browser-Native Format (JSON + Binary Blobs)**
```typescript
// .mockup project format (JSON)
interface ProjectFile {
  version: string;           // Schema version (e.g., "1.0")
  metadata: {
    name: string;
    created: string;         // ISO timestamp
    modified: string;
    author?: string;
    thumbnail?: string;      // Base64 or URL
  };
  
  scene: {
    background: {
      type: 'color' | 'gradient' | 'image';
      value: string;         // Hex color, gradient def, or image URL
    };
    
    devices: {
      id: string;
      modelId: string;       // Reference to device library
      position: [number, number, number];
      rotation: [number, number, number];
      scale: [number, number, number];
      
      screen: {
        content: {
          type: 'image' | 'video' | 'lottie' | 'figma';
          source: string;    // Blob URL or external URL
          blobId?: string;   // Reference to IndexedDB blob
          fit: 'fill' | 'contain' | 'cover';
          position: [number, number];
          scale: number;
        };
        brightness: number;  // 0-1
      };
      
      labels: Array<{
        id: string;
        text: string;
        position: [number, number, number];
        fontSize: number;
        color: string;
        font: string;
      }>;
    }[];
  };
  
  animation: AnimationTimeline;
  
  export: {
    resolution: { width: number; height: number };
    fps: number;
    format: 'mp4' | 'webm' | 'gif' | 'png' | 'jpg';
    quality: number;         // 0-100
    transparent: boolean;
  };
  
  // References to binary blobs (images/videos)
  blobs: {
    [blobId: string]: {
      type: string;          // MIME type
      size: number;          // Bytes
      filename: string;
    };
  };
}
```

**Storage Strategy**
```typescript
// IndexedDB schema with Dexie
import Dexie, { Table } from 'dexie';

interface ProjectRecord {
  id: string;
  name: string;
  data: ProjectFile;         // JSON data
  thumbnail: Blob;           // Preview image
  modified: Date;
  synced: boolean;           // Cloud sync status
}

interface BlobRecord {
  id: string;
  projectId: string;
  data: Blob;                // Binary data (images, videos)
  type: string;              // MIME type
  size: number;
}

interface DeviceModelRecord {
  id: string;
  name: string;
  category: string;
  glb: Blob;                 // Binary glTF model
  thumbnail: Blob;
  metadata: any;
}

class MockupDB extends Dexie {
  projects!: Table<ProjectRecord>;
  blobs!: Table<BlobRecord>;
  devices!: Table<DeviceModelRecord>;
  
  constructor() {
    super('MockupDB');
    this.version(1).stores({
      projects: 'id, name, modified, synced',
      blobs: 'id, projectId, type',
      devices: 'id, category, name'
    });
  }
}

export const db = new MockupDB();
```

**File Import/Export**
```typescript
// Export project as single file (.mockup)
async function exportProject(projectId: string): Promise<Blob> {
  const project = await db.projects.get(projectId);
  const blobs = await db.blobs.where({ projectId }).toArray();
  
  // Create ZIP archive with JSZip
  const zip = new JSZip();
  zip.file('project.json', JSON.stringify(project.data, null, 2));
  
  // Add all blobs
  for (const blob of blobs) {
    zip.file(`blobs/${blob.id}`, blob.data);
  }
  
  return await zip.generateAsync({ type: 'blob' });
}

// Import project from file
async function importProject(file: File): Promise<string> {
  const zip = await JSZip.loadAsync(file);
  
  // Read project JSON
  const projectJson = await zip.file('project.json')!.async('text');
  const projectData: ProjectFile = JSON.parse(projectJson);
  
  // Generate new ID
  const projectId = generateId();
  
  // Save project
  await db.projects.add({
    id: projectId,
    name: projectData.metadata.name,
    data: projectData,
    thumbnail: await generateThumbnail(projectData),
    modified: new Date(),
    synced: false
  });
  
  // Save blobs
  const blobFiles = zip.folder('blobs')!.files;
  for (const [filename, file] of Object.entries(blobFiles)) {
    const data = await file.async('blob');
    const blobId = filename.split('/').pop()!;
    
    await db.blobs.add({
      id: blobId,
      projectId,
      data,
      type: projectData.blobs[blobId].type,
      size: data.size
    });
  }
  
  return projectId;
}
```

### Cloud Sync Format

**MessagePack Binary Protocol**
```typescript
import { encode, decode } from '@msgpack/msgpack';

// Efficient binary serialization for sync
interface SyncMessage {
  type: 'update' | 'delete' | 'create';
  timestamp: number;
  userId: string;
  projectId: string;
  
  // Delta changes (not full project)
  changes: {
    path: string;            // JSONPath to changed property
    value: any;              // New value
    previous?: any;          // Old value (for undo)
  }[];
}

// Compress and send to server
function syncChanges(changes: SyncMessage) {
  const encoded = encode(changes);
  socket.emit('sync', encoded);
}

// Receive and apply changes from server
socket.on('sync', (data: ArrayBuffer) => {
  const message = decode(new Uint8Array(data)) as SyncMessage;
  applyChanges(message);
});
```

---

## 7. Export Pipeline

### Video Export Architecture

**Client-Side Rendering (WebCodecs API)**
```typescript
import { VideoEncoder, VideoFrame } from 'webcodecs';

class VideoExporter {
  private encoder: VideoEncoder;
  private muxer: MP4Muxer;
  private canvas: OffscreenCanvas;
  private renderer: THREE.WebGLRenderer;
  
  async export(config: ExportConfig): Promise<Blob> {
    // Initialize encoder
    this.encoder = new VideoEncoder({
      output: (chunk, metadata) => this.muxer.addVideoChunk(chunk, metadata),
      error: (e) => console.error('Encoding error:', e)
    });
    
    this.encoder.configure({
      codec: 'vp09.00.10.08', // VP9 Profile 0
      width: config.width,
      height: config.height,
      bitrate: config.bitrate || 10_000_000, // 10 Mbps
      framerate: config.fps || 60,
      alpha: config.transparent ? 'keep' : 'discard'
    });
    
    // Render frames
    const totalFrames = Math.ceil(config.duration * config.fps);
    
    for (let frame = 0; frame < totalFrames; frame++) {
      const time = frame / config.fps;
      
      // Update animation
      this.animationEngine.seek(time);
      
      // Render to offscreen canvas
      this.renderer.render(this.scene, this.camera);
      
      // Create video frame
      const videoFrame = new VideoFrame(this.canvas, {
        timestamp: time * 1_000_000 // Microseconds
      });
      
      // Encode frame
      this.encoder.encode(videoFrame, { keyFrame: frame % 60 === 0 });
      videoFrame.close();
      
      // Progress callback
      config.onProgress?.(frame / totalFrames);
    }
    
    // Finalize
    await this.encoder.flush();
    const blob = await this.muxer.finalize();
    
    return blob;
  }
}
```

**Server-Side Rendering (Puppeteer Cluster)**
```typescript
// For higher quality/resolution exports
// Node.js server with Puppeteer

import { Cluster } from 'puppeteer-cluster';
import ffmpeg from 'fluent-ffmpeg';

const cluster = await Cluster.launch({
  concurrency: Cluster.CONCURRENCY_CONTEXT,
  maxConcurrency: 4,
  puppeteerOptions: {
    headless: true,
    args: ['--use-gl=egl', '--enable-webgl']
  }
});

cluster.task(async ({ page, data: { projectId, config } }) => {
  // Load project in headless browser
  await page.goto(`https://app.example.com/render/${projectId}`);
  await page.waitForSelector('#render-ready');
  
  // Set viewport for export resolution
  await page.setViewport({
    width: config.width,
    height: config.height,
    deviceScaleFactor: 1
  });
  
  // Capture frames
  const frames: Buffer[] = [];
  const totalFrames = Math.ceil(config.duration * config.fps);
  
  for (let frame = 0; frame < totalFrames; frame++) {
    const time = frame / config.fps;
    
    // Seek to timestamp
    await page.evaluate((t) => {
      window.animationEngine.seek(t);
    }, time);
    
    // Capture screenshot
    const screenshot = await page.screenshot({
      omitBackground: config.transparent,
      type: 'png'
    });
    
    frames.push(screenshot);
  }
  
  // Encode with FFmpeg
  return await encodeVideo(frames, config);
});

function encodeVideo(frames: Buffer[], config: ExportConfig): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    const command = ffmpeg()
      .input('pipe:0')
      .inputFormat('image2pipe')
      .inputFPS(config.fps)
      .videoCodec('libx264')
      .outputOptions([
        '-preset medium',
        '-crf 18',
        '-pix_fmt yuv420p'
      ])
      .format('mp4')
      .on('error', reject)
      .on('data', (chunk) => chunks.push(chunk))
      .on('end', () => resolve(Buffer.concat(chunks)));
    
    // Pipe frames
    frames.forEach((frame) => command.input(frame));
    command.run();
  });
}
```

### Image Export

```typescript
// High-resolution still image export
async function exportImage(config: ImageExportConfig): Promise<Blob> {
  // Create high-res offscreen canvas
  const canvas = new OffscreenCanvas(config.width, config.height);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true
  });
  
  renderer.setPixelRatio(config.supersampling || 2);
  renderer.setSize(config.width, config.height);
  
  // Render scene
  renderer.render(scene, camera);
  
  // Convert to blob
  const blob = await canvas.convertToBlob({
    type: config.format === 'png' ? 'image/png' : 'image/jpeg',
    quality: config.quality / 100
  });
  
  return blob;
}
```

### GIF Export

```typescript
import GIFEncoder from 'gif-encoder-2';

async function exportGIF(config: GIFExportConfig): Promise<Blob> {
  const encoder = new GIFEncoder(config.width, config.height, 'neuquant');
  encoder.setQuality(config.quality || 10);
  encoder.setRepeat(config.loop ? 0 : -1);
  encoder.setDelay(1000 / config.fps);
  encoder.start();
  
  const totalFrames = Math.ceil(config.duration * config.fps);
  
  for (let frame = 0; frame < totalFrames; frame++) {
    const time = frame / config.fps;
    animationEngine.seek(time);
    renderer.render(scene, camera);
    
    // Get ImageData from canvas
    const imageData = renderer.domElement.getContext('2d')!
      .getImageData(0, 0, config.width, config.height);
    
    encoder.addFrame(imageData.data);
    config.onProgress?.(frame / totalFrames);
  }
  
  encoder.finish();
  const buffer = encoder.out.getData();
  
  return new Blob([buffer], { type: 'image/gif' });
}
```

---

## 8. Device Library System

### Device Management

```typescript
// Device library structure
interface DeviceLibrary {
  categories: {
    phones: DeviceModel[];
    tablets: DeviceModel[];
    laptops: DeviceModel[];
    desktops: DeviceModel[];
    watches: DeviceModel[];
  };
  
  featured: string[];        // Device IDs
  recent: string[];          // Recently used device IDs
  custom: DeviceModel[];     // User-uploaded models
}

// Device model registry
class DeviceRegistry {
  private models = new Map<string, DeviceModel>();
  private cache = new Map<string, THREE.Group>();
  
  // Load device library from CDN
  async loadLibrary() {
    const response = await fetch(`${CDN_URL}/devices/library.json`);
    const library: DeviceLibrary = await response.json();
    
    // Register all devices
    for (const category of Object.values(library.categories)) {
      for (const device of category) {
        this.models.set(device.metadata.id, device);
      }
    }
  }
  
  // Get device model (with caching)
  async getDevice(deviceId: string): Promise<THREE.Group> {
    if (this.cache.has(deviceId)) {
      return this.cache.get(deviceId)!.clone();
    }
    
    const model = this.models.get(deviceId);
    if (!model) throw new Error(`Device not found: ${deviceId}`);
    
    // Load GLB file
    const gltf = await gltfLoader.loadAsync(model.glbUrl);
    const deviceGroup = gltf.scene;
    
    // Cache for reuse
    this.cache.set(deviceId, deviceGroup);
    
    return deviceGroup.clone();
  }
  
  // Search devices
  search(query: string): DeviceModel[] {
    const results: DeviceModel[] = [];
    const lowerQuery = query.toLowerCase();
    
    for (const model of this.models.values()) {
      if (
        model.metadata.name.toLowerCase().includes(lowerQuery) ||
        model.metadata.category.includes(lowerQuery)
      ) {
        results.push(model);
      }
    }
    
    return results;
  }
}
```

### Custom Device Upload

```typescript
// Allow users to upload custom GLB models
async function uploadCustomDevice(file: File): Promise<DeviceModel> {
  // Validate GLB file
  const gltf = await gltfLoader.loadAsync(URL.createObjectURL(file));
  
  // Extract metadata
  const metadata = extractDeviceMetadata(gltf);
  
  // Generate thumbnail
  const thumbnail = await generateDeviceThumbnail(gltf.scene);
  
  // Store in IndexedDB
  const deviceId = generateId();
  await db.devices.add({
    id: deviceId,
    name: metadata.name,
    category: metadata.category,
    glb: file,
    thumbnail,
    metadata
  });
  
  return {
    metadata: { ...metadata, id: deviceId },
    glbUrl: URL.createObjectURL(file)
  };
}
```

---

## 9. UI/UX Architecture

### Component Structure (React + Tailwind)

```typescript
// Main application layout
const App = () => {
  return (
    <div className="flex h-screen">
      {/* Left sidebar - Device library */}
      <Sidebar className="w-64">
        <DeviceLibrary />
      </Sidebar>
      
      {/* Center - 3D Canvas */}
      <main className="flex-1 relative">
        <Canvas3D />
        <FloatingToolbar />
      </main>
      
      {/* Right sidebar - Inspector */}
      <Sidebar className="w-80">
        <InspectorPanel />
      </Sidebar>
      
      {/* Bottom - Timeline */}
      <Footer className="h-48">
        <TimelineEditor />
      </Footer>
    </div>
  );
};

// 3D Canvas component (React Three Fiber)
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

const Canvas3D = () => {
  return (
    <Canvas
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      }}
      shadows
      dpr={[1, 2]}
    >
      {/* Camera */}
      <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={50} />
      <OrbitControls />
      
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
      <hemisphereLight intensity={0.3} />
      
      {/* Scene content */}
      <SceneDevices />
      <Environment />
      
      {/* Post-processing */}
      <EffectComposer>
        <Bloom intensity={0.5} />
        <SSAO />
      </EffectComposer>
    </Canvas>
  );
};

// Device library browser
const DeviceLibrary = () => {
  const [category, setCategory] = useState<string>('phones');
  const [search, setSearch] = useState<string>('');
  
  return (
    <div className="p-4">
      {/* Search */}
      <input
        type="text"
        placeholder="Search devices..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full mb-4 px-3 py-2 border rounded"
      />
      
      {/* Category tabs */}
      <Tabs value={category} onChange={setCategory}>
        <Tab value="phones">📱 Phones</Tab>
        <Tab value="tablets">📲 Tablets</Tab>
        <Tab value="laptops">💻 Laptops</Tab>
        <Tab value="desktops">🖥️ Desktops</Tab>
        <Tab value="watches">⌚ Watches</Tab>
      </Tabs>
      
      {/* Device grid */}
      <DeviceGrid category={category} search={search} />
    </div>
  );
};

// Inspector panel (properties)
const InspectorPanel = () => {
  const selectedDevice = useStore((state) => state.selectedDevice);
  
  if (!selectedDevice) {
    return <EmptyState>Select a device to edit properties</EmptyState>;
  }
  
  return (
    <div className="p-4 space-y-4">
      <Section title="Transform">
        <Vector3Input label="Position" value={selectedDevice.position} />
        <Vector3Input label="Rotation" value={selectedDevice.rotation} />
        <Vector3Input label="Scale" value={selectedDevice.scale} />
      </Section>
      
      <Section title="Screen Content">
        <ImageUpload />
        <Select label="Fit" options={['fill', 'contain', 'cover']} />
        <Slider label="Brightness" min={0} max={1} step={0.01} />
      </Section>
      
      <Section title="Labels">
        <LabelList />
        <Button>+ Add Label</Button>
      </Section>
    </div>
  );
};
```

### State Management (Zustand)

```typescript
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface AppStore {
  // Project state
  project: ProjectFile | null;
  projectId: string | null;
  
  // Scene state
  devices: Map<string, DeviceInstance>;
  selectedDeviceId: string | null;
  
  // Animation state
  timeline: AnimationTimeline;
  isPlaying: boolean;
  currentTime: number;
  
  // UI state
  sidebarOpen: boolean;
  inspectorTab: 'properties' | 'animation' | 'export';
  
  // Actions
  loadProject: (projectId: string) => Promise<void>;
  saveProject: () => Promise<void>;
  addDevice: (modelId: string) => void;
  removeDevice: (deviceId: string) => void;
  updateDevice: (deviceId: string, updates: Partial<DeviceInstance>) => void;
  selectDevice: (deviceId: string | null) => void;
  
  playAnimation: () => void;
  pauseAnimation: () => void;
  seekAnimation: (time: number) => void;
  
  exportVideo: (config: ExportConfig) => Promise<Blob>;
  exportImage: (config: ImageExportConfig) => Promise<Blob>;
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      project: null,
      projectId: null,
      devices: new Map(),
      selectedDeviceId: null,
      timeline: createDefaultTimeline(),
      isPlaying: false,
      currentTime: 0,
      sidebarOpen: true,
      inspectorTab: 'properties',
      
      loadProject: async (projectId) => {
        const project = await db.projects.get(projectId);
        set({ project: project.data, projectId });
        
        // Load devices into scene
        const devices = new Map();
        for (const device of project.data.scene.devices) {
          const instance = await createDeviceInstance(device);
          devices.set(device.id, instance);
        }
        set({ devices });
      },
      
      saveProject: async () => {
        const { project, projectId } = get();
        await db.projects.update(projectId, {
          data: project,
          modified: new Date()
        });
      },
      
      addDevice: (modelId) => {
        const device = createDefaultDeviceInstance(modelId);
        const { devices } = get();
        devices.set(device.id, device);
        set({ devices: new Map(devices) });
      },
      
      // ... other actions
    }),
    {
      name: 'mockup-app-storage',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        inspectorTab: state.inspectorTab
      })
    }
  )
);
```

---

## 10. Integration System

### Figma Plugin

**Plugin Architecture**
```typescript
// Figma plugin (runs in Figma)
figma.showUI(__html__, { width: 400, height: 600 });

// Listen for frame selection
figma.on('selectionchange', () => {
  const selection = figma.currentPage.selection;
  
  if (selection.length === 1 && selection[0].type === 'FRAME') {
    const frame = selection[0] as FrameNode;
    
    // Export frame as image
    frame.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } })
      .then((bytes) => {
        // Send to web app
        figma.ui.postMessage({
          type: 'frame-selected',
          frame: {
            name: frame.name,
            width: frame.width,
            height: frame.height,
            image: bytes
          }
        });
      });
  }
});

// Receive messages from web app
figma.ui.onmessage = (msg) => {
  if (msg.type === 'sync-complete') {
    figma.notify('✓ Synced to mockup app');
  }
};
```

**Web App Integration**
```typescript
// In web app - receive Figma data via WebSocket
class FigmaIntegration {
  private socket: WebSocket;
  
  connect() {
    this.socket = new WebSocket('wss://api.example.com/figma');
    
    this.socket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'frame-selected') {
        // Create blob from image bytes
        const blob = new Blob([data.frame.image], { type: 'image/png' });
        const url = URL.createObjectURL(blob);
        
        // Add to selected device
        const deviceId = useStore.getState().selectedDeviceId;
        if (deviceId) {
          useStore.getState().updateDevice(deviceId, {
            screen: {
              content: {
                type: 'image',
                source: url
              }
            }
          });
        }
      }
    });
  }
}
```

### Sketch Integration

**Via File Import**
```typescript
// Parse .sketch file (it's a ZIP)
import JSZip from 'jszip';

async function importSketchFile(file: File): Promise<SketchDocument> {
  const zip = await JSZip.loadAsync(file);
  
  // Read document.json
  const documentJson = await zip.file('document.json')!.async('text');
  const document = JSON.parse(documentJson);
  
  // Extract artboards
  const artboards: SketchArtboard[] = [];
  
  for (const page of document.pages) {
    const pageJson = await zip.file(`pages/${page._ref}.json`)!.async('text');
    const pageData = JSON.parse(pageJson);
    
    for (const layer of pageData.layers) {
      if (layer._class === 'artboard') {
        // Export artboard as image
        const imageFile = zip.file(`images/${layer.do_objectID}.png`);
        if (imageFile) {
          const imageBlob = await imageFile.async('blob');
          artboards.push({
            name: layer.name,
            width: layer.frame.width,
            height: layer.frame.height,
            image: URL.createObjectURL(imageBlob)
          });
        }
      }
    }
  }
  
  return { artboards };
}
```

### Lottie/BodyMovin Support

```typescript
// Render Lottie animations on device screens
import lottie from 'lottie-web';

class LottieTexture extends THREE.VideoTexture {
  constructor(animationData: any, width: number, height: number) {
    // Create offscreen canvas
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    // Initialize Lottie
    const animation = lottie.loadAnimation({
      container: canvas,
      renderer: 'canvas',
      loop: true,
      autoplay: true,
      animationData
    });
    
    // Create texture from canvas
    super(canvas);
    this.minFilter = THREE.LinearFilter;
    this.magFilter = THREE.LinearFilter;
    this.format = THREE.RGBAFormat;
    
    // Update texture on each frame
    animation.addEventListener('enterFrame', () => {
      this.needsUpdate = true;
    });
  }
}

// Usage in scene
async function addLottieToDevice(deviceId: string, lottieUrl: string) {
  const response = await fetch(lottieUrl);
  const animationData = await response.json();
  
  const device = scene.getObjectByName(deviceId);
  const screen = device.getObjectByName('screen');
  
  const texture = new LottieTexture(animationData, 1170, 2532);
  screen.material.map = texture;
}
```

---

## 11. Performance Optimization

### Rendering Performance

**Level of Detail (LOD)**
```typescript
import { LOD } from 'three';

// Create LOD for device models
function createDeviceLOD(deviceModel: DeviceModel): LOD {
  const lod = new LOD();
  
  // High quality (close up)
  lod.addLevel(deviceModel.meshes.high, 0);
  
  // Medium quality
  lod.addLevel(deviceModel.meshes.medium, 5);
  
  // Low quality (far away)
  lod.addLevel(deviceModel.meshes.low, 10);
  
  return lod;
}
```

**Instancing (Multiple Devices)**
```typescript
import { InstancedMesh } from 'three';

// Use instancing for multiple same devices
function createDeviceInstances(modelId: string, count: number) {
  const geometry = deviceRegistry.getGeometry(modelId);
  const material = deviceRegistry.getMaterial(modelId);
  
  const mesh = new InstancedMesh(geometry, material, count);
  
  // Set transforms for each instance
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    matrix.setPosition(i * 2, 0, 0);
    mesh.setMatrixAt(i, matrix);
  }
  
  return mesh;
}
```

**Web Worker for Heavy Computation**
```typescript
// animation-worker.ts
self.addEventListener('message', (event) => {
  const { keyframes, time } = event.data;
  
  // Interpolate keyframes (CPU-intensive)
  const interpolated = interpolateKeyframes(keyframes, time);
  
  self.postMessage(interpolated);
});

// Main thread
const animationWorker = new Worker('/workers/animation-worker.js');

animationWorker.postMessage({
  keyframes: animation.keyframes,
  time: currentTime
});

animationWorker.addEventListener('message', (event) => {
  const state = event.data;
  applyStateToScene(state);
});
```

### Asset Optimization

**Lazy Loading**
```typescript
// Lazy load device models on demand
const deviceComponents = {
  'iphone-15-pro': React.lazy(() => import('./devices/iPhone15Pro')),
  'macbook-pro-16': React.lazy(() => import('./devices/MacBookPro16')),
  // ...
};

// Use in scene
<Suspense fallback={<LoadingPlaceholder />}>
  <DeviceComponent model={selectedModel} />
</Suspense>
```

**Texture Compression**
```typescript
// Use KTX2/Basis Universal for compressed textures
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';

const ktx2Loader = new KTX2Loader();
ktx2Loader.setTranscoderPath('/basis/');
ktx2Loader.detectSupport(renderer);

// Load compressed texture (60-80% smaller)
const texture = await ktx2Loader.loadAsync('/textures/aluminum-ktx2');
```

**Progressive Loading**
```typescript
// Load low-res preview first, then high-res
async function loadProgressiveTexture(url: string) {
  // Load thumbnail immediately
  const thumbnailUrl = url.replace(/\.\w+$/, '-thumb.jpg');
  const thumbnail = await textureLoader.loadAsync(thumbnailUrl);
  material.map = thumbnail;
  
  // Load full resolution in background
  const fullRes = await textureLoader.loadAsync(url);
  material.map = fullRes;
  material.needsUpdate = true;
}
```

### Memory Management

**Texture Disposal**
```typescript
// Properly dispose of textures to prevent memory leaks
function disposeDevice(device: THREE.Object3D) {
  device.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => disposeMaterial(m));
      } else {
        disposeMaterial(child.material);
      }
    }
  });
}

function disposeMaterial(material: THREE.Material) {
  Object.values(material).forEach((value) => {
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  });
  material.dispose();
}
```

**Object Pooling**
```typescript
// Reuse objects instead of creating/destroying
class ObjectPool<T> {
  private pool: T[] = [];
  
  constructor(private factory: () => T) {}
  
  acquire(): T {
    return this.pool.pop() || this.factory();
  }
  
  release(obj: T) {
    this.pool.push(obj);
  }
}

// Usage
const labelPool = new ObjectPool(() => new THREE.Sprite());

// Get label from pool
const label = labelPool.acquire();
scene.add(label);

// Return to pool when done
scene.remove(label);
labelPool.release(label);
```

---

## 12. Cloud Infrastructure

### Backend Architecture

```
┌─────────────────────────────────────────────────┐
│              Cloudflare CDN                     │
│  (Static assets, device models, textures)       │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────┐
│           API Gateway (Node.js)                 │
│    - Authentication (JWT)                       │
│    - Rate limiting                              │
│    - Request routing                            │
└───┬────────────┬───────────────┬────────────────┘
    │            │               │
    │            │               │
┌───▼───┐   ┌────▼────┐   ┌─────▼──────┐
│ Auth  │   │ Project │   │  Export    │
│Service│   │ Service │   │  Service   │
└───┬───┘   └────┬────┘   └─────┬──────┘
    │            │               │
    │            │               │
    └────────────┴───────────────┘
                 │
    ┌────────────▼────────────────┐
    │     PostgreSQL Database     │
    │  - Users                    │
    │  - Projects                 │
    │  - Export jobs              │
    └─────────────────────────────┘
```

**Tech Stack**
- **Runtime:** Node.js 20+ (Bun for performance)
- **Framework:** Hono (lightweight, fast)
- **Database:** PostgreSQL (Supabase)
- **Cache:** Redis (Upstash)
- **Storage:** Cloudflare R2 (S3-compatible)
- **Auth:** Clerk or Auth0
- **Deployment:** Cloudflare Workers / Railway

### API Design

```typescript
// REST API endpoints
const api = {
  // Authentication
  'POST /auth/login': { body: { email, password } },
  'POST /auth/register': { body: { email, password } },
  'POST /auth/refresh': { body: { refreshToken } },
  
  // Projects
  'GET /projects': { query: { page, limit } },
  'GET /projects/:id': {},
  'POST /projects': { body: ProjectFile },
  'PUT /projects/:id': { body: Partial<ProjectFile> },
  'DELETE /projects/:id': {},
  
  // Assets
  'POST /assets/upload': { body: FormData },
  'GET /assets/:id': {},
  'DELETE /assets/:id': {},
  
  // Devices
  'GET /devices': { query: { category, search } },
  'GET /devices/:id': {},
  'POST /devices/custom': { body: FormData }, // Upload custom GLB
  
  // Export
  'POST /export/video': { body: ExportConfig },
  'POST /export/image': { body: ImageExportConfig },
  'GET /export/:jobId/status': {},
  'GET /export/:jobId/download': {},
  
  // Templates
  'GET /templates': { query: { category } },
  'GET /templates/:id': {},
  'POST /templates': { body: ProjectFile },
  
  // Collaboration
  'POST /projects/:id/share': { body: { email, permission } },
  'GET /projects/:id/collaborators': {},
  'DELETE /projects/:id/collaborators/:userId': {}
};
```

**WebSocket for Real-time Collaboration**
```typescript
import { Server } from 'socket.io';

const io = new Server(server);

// Room-based collaboration
io.on('connection', (socket) => {
  socket.on('join-project', (projectId) => {
    socket.join(`project:${projectId}`);
    
    // Broadcast user joined
    socket.to(`project:${projectId}`).emit('user-joined', {
      userId: socket.user.id,
      name: socket.user.name
    });
  });
  
  // Sync changes in real-time
  socket.on('sync', (message: SyncMessage) => {
    // Broadcast to other users in same project
    socket.to(`project:${message.projectId}`).emit('sync', message);
    
    // Save to database (debounced)
    debouncedSave(message.projectId, message.changes);
  });
  
  // Cursor tracking
  socket.on('cursor-move', (data) => {
    socket.to(`project:${data.projectId}`).emit('cursor-move', {
      userId: socket.user.id,
      position: data.position
    });
  });
});
```

### Database Schema (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  subscription_tier VARCHAR(50) DEFAULT 'free',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  data JSONB NOT NULL,
  thumbnail_url TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_updated_at ON projects(updated_at DESC);

-- Assets (images, videos)
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes INTEGER NOT NULL,
  storage_key TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_assets_project_id ON assets(project_id);

-- Custom devices
CREATE TABLE custom_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  metadata JSONB,
  glb_storage_key TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Export jobs
CREATE TABLE export_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  config JSONB NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  output_url TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

CREATE INDEX idx_export_jobs_user_id ON export_jobs(user_id);
CREATE INDEX idx_export_jobs_status ON export_jobs(status);

-- Collaborators
CREATE TABLE project_collaborators (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  permission VARCHAR(50) DEFAULT 'view',
  invited_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (project_id, user_id)
);
```

---

## 13. Challenges & Solutions

### Challenge 1: Performance - 60 FPS Rendering

**Problem:** WebGL rendering can be slow on lower-end devices.

**Solutions:**
1. **Adaptive Quality:** Detect GPU capability and adjust settings
```typescript
function detectGPUTier(): 'low' | 'medium' | 'high' {
  const gl = canvas.getContext('webgl2');
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
  
  // Check for integrated vs dedicated GPU
  if (renderer.includes('Intel') || renderer.includes('Integrated')) {
    return 'low';
  } else if (renderer.includes('GTX') || renderer.includes('RTX')) {
    return 'high';
  }
  return 'medium';
}

// Apply settings based on tier
const settings = {
  low: { shadows: false, antialiasing: false, pixelRatio: 1 },
  medium: { shadows: true, antialiasing: false, pixelRatio: 1.5 },
  high: { shadows: true, antialiasing: true, pixelRatio: 2 }
};
```

2. **Frame Rate Throttling:** Allow users to set target FPS
3. **Culling:** Don't render objects outside camera frustum
4. **Simplified Shaders:** Fallback to simpler materials on low-end GPUs

### Challenge 2: Video Export Quality

**Problem:** Browser video encoding lacks quality of native tools.

**Solutions:**
1. **Server-Side Rendering:** Use Puppeteer cluster for high-quality exports
2. **FFmpeg Integration:** Professional video encoding on server
3. **Client-Side for Previews:** Fast client-side for previews/drafts
4. **Progressive Enhancement:** Detect WebCodecs support and use when available

### Challenge 3: Large File Handling

**Problem:** Browsers have limited storage and memory.

**Solutions:**
1. **Streaming Upload:** Use chunked upload for large videos
```typescript
async function uploadLargeFile(file: File) {
  const chunkSize = 5 * 1024 * 1024; // 5 MB chunks
  const totalChunks = Math.ceil(file.size / chunkSize);
  
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end);
    
    await fetch('/api/upload/chunk', {
      method: 'POST',
      headers: { 'X-Chunk': `${i}/${totalChunks}` },
      body: chunk
    });
  }
}
```

2. **Proxy Textures:** Use low-res proxies during editing, full-res for export
3. **Quota Management:** Check storage quota and warn users
4. **Cloud Offload:** Store assets in cloud, reference by URL

### Challenge 4: Cross-Browser Compatibility

**Problem:** Safari lags behind in WebGL/WebCodecs support.

**Solutions:**
1. **Feature Detection:** Graceful degradation for missing APIs
2. **Polyfills:** Use polyfills for WebCodecs where possible
3. **Fallback Rendering:** Use alternative methods for unsupported browsers
4. **Progressive Enhancement:** Core features work everywhere, advanced features on modern browsers

### Challenge 5: 3D Model Licensing

**Problem:** Can't distribute Apple device models without permission.

**Solutions:**
1. **Generic Models:** Create generic phone/laptop shapes
2. **User Upload:** Allow users to bring their own models
3. **Partnerships:** Partner with device manufacturers for official models
4. **Community Library:** User-contributed models with proper licensing

---

## 14. Implementation Roadmap

### Phase 1: MVP (Months 1-3)

**Goal:** Basic 3D mockup creator with single device and simple animations.

**Features:**
- ✅ Three.js scene with single device (iPhone generic)
- ✅ Image upload to device screen
- ✅ Basic camera controls (OrbitControls)
- ✅ Simple timeline with play/pause
- ✅ PNG export (screenshot)
- ✅ Local project save/load (IndexedDB)

**Tech Stack:**
- React + Vite
- Three.js + React Three Fiber
- Tailwind CSS
- Zustand (state)
- Dexie (storage)

**Deliverables:**
- Working web app
- 1 device model (iPhone)
- 3 preset animations
- Basic UI

### Phase 2: Core Features (Months 4-6)

**Goal:** Multiple devices, advanced animations, video export.

**Features:**
- ✅ Device library (10+ devices: phones, tablets, laptops)
- ✅ Multi-device scenes
- ✅ Advanced animation timeline with keyframe editor
- ✅ 11 preset animations (matching Rotato)
- ✅ Video export (WebCodecs, MP4)
- ✅ GIF export
- ✅ Custom labels/text overlays

**Tech Stack:**
- + GSAP (animation)
- + WebCodecs API
- + GIF encoder

**Deliverables:**
- 10+ device models
- Full timeline editor
- Video/GIF export
- Label system

### Phase 3: Integrations (Months 7-9)

**Goal:** Design tool integrations and cloud sync.

**Features:**
- ✅ Figma plugin integration
- ✅ Sketch file import
- ✅ Lottie/BodyMovin support
- ✅ Cloud project sync
- ✅ User authentication
- ✅ Template library
- ✅ Collaboration (basic)

**Tech Stack:**
- + Node.js backend
- + PostgreSQL (Supabase)
- + Socket.io (WebSocket)
- + Clerk (auth)
- + Cloudflare R2 (storage)

**Deliverables:**
- Figma plugin
- Cloud backend
- Template marketplace
- Real-time collaboration

### Phase 4: Polish & Scale (Months 10-12)

**Goal:** Production-ready, monetization, performance optimization.

**Features:**
- ✅ Server-side rendering (high-quality exports)
- ✅ Custom device upload
- ✅ Advanced materials (PBR, glass, reflections)
- ✅ Subscription billing (Stripe)
- ✅ Analytics & monitoring
- ✅ Mobile responsive UI
- ✅ PWA (offline support)
- ✅ Performance optimization

**Tech Stack:**
- + Puppeteer cluster
- + FFmpeg
- + Stripe
- + PostHog (analytics)
- + Sentry (error tracking)

**Deliverables:**
- Production deployment
- Subscription plans
- 50+ device models
- Mobile app (PWA)

---

## 15. Technical Specifications

### Browser Requirements

| Feature | Chrome | Safari | Firefox | Edge |
|---------|--------|--------|---------|------|
| WebGL 2.0 | ✅ 56+ | ✅ 15+ | ✅ 51+ | ✅ 79+ |
| WebCodecs | ✅ 94+ | ❌ 16.4+ (partial) | ❌ | ✅ 94+ |
| OffscreenCanvas | ✅ 69+ | ✅ 16.4+ | ✅ 105+ | ✅ 79+ |
| IndexedDB | ✅ All | ✅ All | ✅ All | ✅ All |
| File System Access | ✅ 86+ | ❌ | ❌ | ✅ 86+ |
| WebSocket | ✅ All | ✅ All | ✅ All | ✅ All |

**Minimum Requirements:**
- Chrome 100+, Safari 16+, Firefox 105+, Edge 100+
- 4 GB RAM
- GPU with WebGL 2.0 support
- 500 MB free storage

**Recommended:**
- Chrome 120+
- 8 GB RAM
- Dedicated GPU (GTX 1050 or better)
- 2 GB free storage

### Performance Targets

| Metric | Target | Excellent |
|--------|--------|-----------|
| Initial Load | < 3s | < 1.5s |
| Time to Interactive | < 5s | < 3s |
| 3D Canvas FPS | 60 fps | 120 fps |
| Timeline Scrub | 60 fps | 120 fps |
| Video Export (1080p60) | < 30s | < 15s |
| Image Export (4K) | < 5s | < 2s |
| Project Save | < 1s | < 500ms |
| Device Load | < 2s | < 1s |

### File Size Budgets

| Asset Type | Budget | Notes |
|------------|--------|-------|
| JavaScript Bundle | < 500 KB | gzipped, code-split |
| CSS | < 50 KB | gzipped |
| Device Model (GLB) | < 2 MB | Draco compressed |
| Device Texture | < 512 KB | KTX2 compressed |
| Animation Preset | < 5 KB | JSON |
| Project File | < 10 MB | Excluding blobs |
| Total Initial Load | < 1 MB | Critical path |

### API Rate Limits

| Endpoint | Limit | Burst |
|----------|-------|-------|
| Authentication | 5/min | 10 |
| Project CRUD | 100/min | 200 |
| Asset Upload | 10/min | 20 |
| Export (client) | 10/hour | 15 |
| Export (server) | 5/hour | 10 |
| WebSocket Messages | 100/sec | 200 |

---

## Conclusion

This architecture provides a comprehensive blueprint for building a browser-based 3D mockup generator that rivals native applications. By leveraging modern web technologies (Three.js, WebGL2, WebCodecs) and cloud infrastructure, we can create a powerful, accessible, and scalable platform.

### Key Success Factors

1. **Performance First:** Optimize rendering pipeline for 60 fps
2. **Progressive Enhancement:** Core features work everywhere, advanced features on modern browsers
3. **Cloud-Native:** Leverage cloud for storage, rendering, and collaboration
4. **Extensible:** Plugin system allows third-party integrations
5. **User-Centric:** Focus on intuitive UX and fast workflows

### Estimated Development Effort

- **Team Size:** 3-4 developers (1 3D/WebGL, 1 backend, 1 frontend, 1 full-stack)
- **Timeline:** 12 months to production-ready MVP
- **Tech Debt:** 20% buffer for refactoring and optimization

### Total Cost Estimate (12 months)

- **Development:** $300k-$400k (salaries)
- **Infrastructure:** $5k-$10k (hosting, CDN, database)
- **3D Assets:** $20k-$30k (device models, textures)
- **Licensing:** $5k-$10k (fonts, libraries)
- **Total:** $330k-$450k

### Post-Launch Costs (monthly)

- **Infrastructure:** $500-$2000 (scales with usage)
- **Maintenance:** $10k-$20k (1-2 developers)
- **Total:** $10.5k-$22k/month

---

**Document Status:** Complete  
**Next Steps:** Review architecture, validate technical feasibility, begin Phase 1 implementation

**Contact:** [Your Name/Team]  
**Last Updated:** February 10, 2026
