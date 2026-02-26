# Rotato App - Complete Reverse Engineering Teardown

**Target Application:** Rotato  
**Version:** 154 (Build 1036)  
**Bundle ID:** com.mortenjust.Rendermock  
**Developer:** Otato GmbH (Morten Petersen)  
**Architecture:** ARM64 (Apple Silicon Native)  
**App Size:** 27 MB  
**Analysis Date:** February 10, 2026

---

## Executive Summary

Rotato is a professional 3D device mockup generator for macOS that creates animated product presentations. Built entirely with native Apple frameworks (Swift, SceneKit, Metal), it renders high-quality 3D animations of devices (iPhones, MacBooks, iPads, etc.) with custom content. The app includes sophisticated integrations with design tools (Figma, Sketch), payment systems (Paddle), and cloud services (AWS S3).

---

## 1. Build & Development Information

### Build Environment
- **Xcode Version:** 26.0.1 (Build 17A400)
- **macOS SDK:** 26.0 (Build 25A352)
- **Build Machine:** macOS 15.1 (25A354)
- **Minimum OS:** macOS 12.0+
- **Swift Version:** Latest (Swift 6.0 era)
- **Compiler:** LLVM Clang 1.0

### Code Signing
- **Team ID:** UDGLB23X37
- **Authority:** Developer ID Application: Morten Petersen
- **Runtime:** Hardened Runtime enabled (26.0.0)
- **Notarization:** Fully notarized
- **CDHash:** e1ed2e91306f2662913acf59423ecca5646cd82f

### Developer Paths (Embedded in Binary)
```
/Users/mortenjust/Library/Developer/Xcode/DerivedData/FastlaneRelease-esrozkbjojmfvrbzkazfpkfeqhly/
```
This reveals:
- Built with Fastlane for automated releases
- Developer: Morten Just (@mortenjust)
- Uses AWS SDK Swift packages
- Uses Smithy Swift packages

---

## 2. Core Architecture

### Programming Language & Paradigm
- **Primary:** Swift (100% Swift codebase)
- **UI Framework:** AppKit (macOS native) + SwiftUI (modern components)
- **Architecture Pattern:** Document-based MVC/MVVM hybrid

### Key Source Files Identified
```
Rotato/Document.swift              - Document model & persistence
Rotato/CanvasViewController.swift  - Main 3D canvas controller
Rotato/SceneGraphView.swift        - SceneKit scene management
Rotato/StyrosteelRenderer.swift    - Custom rendering pipeline
Rotato/RealtimeRecorder.swift      - Live device capture
Rotato/VidWriter.swift             - Video export system
Rotato/FigmaServer.swift           - Figma plugin bridge
Rotato/FigmaPhoneController.swift  - Figma device sync
Rotato/SketchArtboard.swift        - Sketch integration
Rotato/BodyMovinTypes.swift        - Lottie/BodyMovin support
Rotato/ExportToPWA.swift           - Progressive Web App export
Rotato/RenderConfigHostingController.swift - Render settings
Rotato/FilePromiseDraggable.swift  - Drag & drop support
Rotato/Interpolation Ease.swift    - Animation easing functions
Rotato/DragView.swift              - Custom drag interactions
Rotato/AddLabelsView.swift         - Text overlay system
Rotato/TutorialButton.swift        - Onboarding system
Rotato/NumberTextField + Appkit.swift - Custom input controls
Rotato/NSImage + base64 + export.swift - Image utilities
Rotato/View + trackDrag.swift      - Gesture tracking
Rotato/EmailAskerVC + WKScriptMessageHandler.swift - User engagement
Rotato/Sysctl.swift                - System information
```

---

## 3. Framework Dependencies

### Apple System Frameworks (Linked)

#### Core Graphics & Media
```
/System/Library/Frameworks/CoreGraphics.framework
/System/Library/Frameworks/CoreImage.framework
/System/Library/Frameworks/CoreMedia.framework (v3255.79.5)
/System/Library/Frameworks/CoreMediaIO.framework - Device capture
/System/Library/Frameworks/CoreVideo.framework (v706.46.5)
/System/Library/Frameworks/VideoToolbox.framework - Hardware encoding
/System/Library/Frameworks/AVFoundation.framework - Video/audio
/System/Library/Frameworks/AVFAudio.framework
/System/Library/Frameworks/AVKit.framework
/System/Library/Frameworks/_AVKit_SwiftUI.framework
```

#### 3D & Rendering
```
/System/Library/Frameworks/SceneKit.framework (v608.0.0) - Main 3D engine
/System/Library/Frameworks/Metal.framework (v370.63.1) - GPU acceleration
/System/Library/Frameworks/MetalPerformanceShaders.framework (v129.0.19)
/System/Library/Frameworks/ModelIO.framework (v268.1.6) - 3D model I/O
/System/Library/Frameworks/QuartzCore.framework (v1193.18.35)
```

#### UI Frameworks
```
/System/Library/Frameworks/AppKit.framework (v2685.10.108)
/System/Library/Frameworks/Cocoa.framework
/System/Library/Frameworks/SwiftUI.framework (v7.0.84)
```

#### System Services
```
/System/Library/Frameworks/Foundation.framework (v4040.1.255)
/System/Library/Frameworks/CoreFoundation.framework (v4040.1.255)
/System/Library/Frameworks/CFNetwork.framework (v3860.100.1)
/System/Library/Frameworks/Combine.framework (v3023.0.0) - Reactive programming
/System/Library/Frameworks/CoreServices.framework (v1226.0.0)
/System/Library/Frameworks/CoreTransferable.framework - Drag & drop
/System/Library/Frameworks/CryptoKit.framework - Encryption
/System/Library/Frameworks/IOKit.framework (v275.0.0)
/System/Library/Frameworks/Security.framework (v61901.0.87)
/System/Library/Frameworks/UserNotifications.framework
/System/Library/Frameworks/WebKit.framework (v622.1.22) - Embedded web views
/System/Library/Frameworks/JavaScriptCore.framework (v622.1.22)
```

#### System Libraries
```
/usr/lib/libc++.1.dylib - C++ standard library
/usr/lib/libobjc.A.dylib (v228.0.0)
/usr/lib/libSystem.B.dylib (v1356.0.0)
/usr/lib/libcompression.dylib
/usr/lib/libsqlite3.dylib (v377.0.0) - Local database
/usr/lib/libxml2.2.dylib (v10.9.0)
/usr/lib/libz.1.dylib (v1.2.12)
```

#### Swift Standard Libraries (60+ Swift dylibs)
```
libswiftCore.dylib
libswiftAVFoundation.dylib
libswiftSceneKit.dylib
libswiftMetal.dylib
libswiftMetalKit.dylib
libswiftAppKit.dylib
libswiftFoundation.dylib
libswiftCoreGraphics.dylib
libswiftCoreImage.dylib
libswiftCoreMedia.dylib
libswiftQuartzCore.dylib
libswiftModelIO.dylib
libswiftVideoToolbox.dylib
libswift_Concurrency.dylib
... and 40+ more
```

### Third-Party Frameworks

#### Paddle SDK (v4.4.3)
**Location:** `@rpath/Paddle.framework/Versions/A/Paddle`
**Purpose:** Payment processing & licensing
**Components:**
- Purchase windows (PADProductWindow.nib, PADCheckoutWindow.nib)
- Activation system (PADActivateWindow.nib)
- License validation
- Trial management (PADProductNoTrialWindow.nib)
- Localized in English (en.lproj)

**Bundle ID:** com.paddle.Paddle  
**Build Environment:** macOS SDK 13.3 (2023)

#### Sparkle Framework (v2.6.0)
**Location:** `@rpath/Sparkle.framework/Versions/B/Sparkle`
**Purpose:** Automatic app updates
**Configuration:**
- Feed URL: `https://download.rota.to/appcast.xml`
- EdDSA Public Key: `hdT9fVKFoMa6gpmE9qHx0K8v5pSGhUhG8ipkz+fcLzA=`
- Automatic checks: Enabled
- Includes Updater.app for installation
- XPC Services: Downloader.xpc, Installer.xpc

#### AWS SDK Swift
**Location:** `aws-sdk-swift_AWSS3.bundle`, `aws-sdk-swift_AWSClientRuntime.bundle`
**Purpose:** Cloud storage integration (likely for templates/assets)
**Components:**
- S3 client for object storage
- AWS Common Runtime Kit
- HTTP client runtime
- Event stream support
- Smithy client runtime

**GitHub Reference:** https://github.com/awslabs/aws-sdk-swift

**Privacy:** No tracking, file timestamp access only

---

## 4. 3D Rendering System

### SceneKit Pipeline

#### Master Scene Structure
**Location:** `SharedResources/art.scnassets/Master/MasterScene.scn`
**Format:** Apple Binary Property List (compiled scene)

**Scene Hierarchy:**
```
MasterScene.scn           - Root scene container
├── Custom Model.scn      - Custom device models
├── RotatoTag.scn         - Branding/watermark scene
└── Animation Masters/
    └── defaultKeyframes.keyframes - Base animation template
```

#### Material System
```
art.scnassets/Materials/
├── customFreeTag.png     - Free version watermark
└── freetag.png           - Alternative watermark
```

#### Metal Shaders
**File:** `default.metallib` (11 MB compiled Metal library)
**Purpose:** Custom GPU shaders for:
- Realistic device materials (glass, aluminum, plastic)
- Screen reflections
- Ambient occlusion
- HDR rendering
- Post-processing effects

#### USDZ Support
**File:** `transform.usdz`
**Format:** Zip archive (Universal Scene Description)
**Purpose:** AR Quick Look support, 3D model interchange

### Animation System

#### Keyframe Format
**Extension:** `.keyframes`
**Format:** NSKeyedArchiver binary property list
**Encoding:** NSKeyedArchiver

**Keyframe Structure:**
```json
{
  "duration": 30,
  "position": { "x": -1.95, "y": 3.25, "z": 10.59 },
  "eulerAngles": { "x": 0, "y": 0, "z": 0 },
  "rotation": 9,
  "orientation": 11,
  "focusDistance": 4.806034088134766,
  "artboardItemLevitation": 13,
  "lidOpenness": 13,
  "easingV2": 50,
  "labelsPosition": 33,
  "rigEulerAngles": 31,
  "rigTransform": 40,
  "povTransform": 35,
  "devicesTransform": 49,
  "thumbnail": 14
}
```

**Properties:**
- Position (3D coordinates)
- Euler angles (rotation)
- Device-specific transforms (laptop lid, phone orientation)
- Camera POV transforms
- Label positioning
- Easing functions (v2 format)
- Levitation effects
- Focus distance (depth of field)

#### Built-in Animations (11 presets)
Each animation includes:
- `.keyframes` file (binary plist)
- `.mp4` preview (25-56 KB)

**Animation Library:**
```
01-topturn.keyframes (34 KB video)      - Top rotation reveal
02-bottom-turn.keyframes (37 KB)        - Bottom rotation
03-flip-in.keyframes (28 KB)            - Flip entrance
04-flip-up.keyframes (25 KB)            - Upward flip
05-pan-across.keyframes (26 KB)         - Horizontal pan
06-hover.keyframes (56 KB)              - Floating hover
08-slide-in.keyframes (28 KB)           - Slide entrance
09-dangle.keyframes (31 KB)             - Swinging motion
10-hoist-down.keyframes (31 KB)         - Lowering motion
11-edging.keyframes (28 KB)             - Edge rotation
12-slide-in.keyframes (34 KB)           - Alternative slide
```

**Animation Naming Convention:**
- Missing #07 (possibly removed or deprecated)
- Two separate slide-in animations (#08, #12)

---

## 5. File Formats & Document Types

### Proprietary Formats

#### .rotato - Project Document
**UTI:** `otato.rotato` (no official UTType declaration)
**Class:** `Rotato.Document`
**Type:** Package or Archive
**Role:** Editor (owner)
**Contains:**
- Scene configuration
- Device models and positions
- Animation keyframes
- Content references (images/videos)
- Export settings
- Layer hierarchy

#### .rotatotemplate - Template Files
**UTI:** `otato.rotato.template`
**Extension:** `.rotatotemplate`
**Type:** Package
**Icon Components:**
- Background: `template-icon-bg`
- Badge: `template-icon-image`
- Text: "TEMPLATE"
**Purpose:** Reusable scene presets
**Source:** `https://in-app-templates-mac.rotato.app/rotato-templates`

#### .keyframes - Animation Data
**UTI:** `otato.rotato.keyframes`
**Extension:** `.keyframes`
**Format:** NSKeyedArchiver binary property list
**Role:** Editor (owner)
**Package:** No (single file)

#### .rotatobundleinstaller - Bundle Packages
**UTI:** `otato.rotato.bundleinstaller`
**Extension:** `.rotatobundleinstaller`
**Type:** Installer package
**Icon Components:**
- Background: `bundle-installer-icon-bg`
- Badge: `bundle-installer-icon-image`
- Text: "INSTALL"
**Purpose:** Device model bundles, template packs

### Supported Import Formats

#### Images & Videos
- Standard image formats (via AppKit)
- Video formats (via AVFoundation)
- Live device mirroring (iOS/iPadOS via CoreMediaIO)

#### Design Tool Imports
- **Sketch:** `.sketch` files via SketchArtboard integration
- **Figma:** Plugin bridge (FigmaServer, FigmaPhoneController)
- **Lottie/BodyMovin:** JSON animation format

#### 3D Formats
- **SceneKit:** `.scn` (binary/XML)
- **USDZ:** Universal Scene Description (AR)
- **ModelIO:** Various 3D model formats

---

## 6. User Interface Architecture

### Storyboard Structure (58 NIB files)

#### Main.storyboard - Primary UI
**Location:** `Base.lproj/Main.storyboardc/`
**Components:**
```
MainMenu.nib                  - Menu bar
Document Window Controller.nib - Main document window
sidebarSplit.nib              - Sidebar split view
Mirror.nib                    - Device mirroring view
multiSettings.nib             - Batch settings
progressReporter.nib          - Export progress
PurchaseWindow.nib            - License purchase UI
NSHostingController-*.nib     - SwiftUI integration points (2x)
[Additional view controllers] - 7 more view NIBs
```

#### Inspectors.storyboard - Property Panels
**Components:**
```
animationSidebar.nib          - Animation timeline & keyframe editor
formatSidebar.nib             - Export format settings
sceneLabelEditor.nib          - Text overlay editor
sceneLabelWidgetViewController.nib - Label widgets
NSHostingController-DM8-VT-qWy.nib - SwiftUI inspector
InspectorTextField.nib        - Custom text input
```

#### DeviceRecorder.storyboard - Live Capture
**Components:**
```
deviceRecorderWindow.nib      - Main recorder window
deviceScreenRecorder.nib      - Screen capture view
plugInNowWindow.nib           - Device connection prompt
AEC-yC-g5z-view-*.nib        - Capture views (2x)
```

#### Modals.storyboard - Dialogs
**Components:**
```
deviceSelector.nib            - Device picker
licenseActivation.nib         - License entry
licenseActivationWindowController.nib
licenseInfoVC.nib             - License details
licenseInfoWindow.nib
expiredInfo.nib               - Trial expiry
expiredLicenseVC.nib
SceneInfoViewController.nib   - Scene metadata
toolbarDropDown.nib           - Toolbar menus
bundleInstallProgressWC.nib   - Bundle installation
[Additional modal views]      - 6 more modal NIBs
```

#### PresentationMode.storyboard - Full Screen
**Components:**
```
presentationViewController.nib
presentationWindow.nib        - Full-screen presentation mode
```

#### EmailAsker.storyboard - User Engagement
**Components:**
```
emailAskerWindowController.nib - Email collection dialog
```

#### Splash.storyboard - Launch
**Components:**
```
splashWindowController.nib    - Splash screen
```

### Custom View Components
```
ToolbarDropdownCollectionViewItem.nib
ToolbarDropdownHeaderView.nib
```

### Assets Catalog
**File:** `Assets.car` (11 MB)
**Format:** Compiled asset catalog
**Contains:**
- App icons (Rotato App Icon.icns)
- UI images
- Color assets
- Toolbar icons
- Device thumbnails

### Typography
**Fonts:**
```
GT-Walsheim-Regular.otf
GT-Walsheim-Bold.otf
```
**License:** Custom font (included in app bundle)
**Usage:** UI text, rendered labels

---

## 7. Device Support & Models

### Supported Device Categories

#### iPhone Models
```
iPhone 8
iPhone XS
Bezel-less iPhone
@iPhone variants (template system)
Generic iPhone variants
```

#### iPad Models
```
iPad 9.7" (iPad, iPad mini)
iPad 10.5" Pro
iPad 11" Pro (2020, 2021)
iPad Pro 11" (1st, 2nd, 3rd gen)
iPad Pro 12.9" (2nd, 3rd gen)
iPad 2021 with Magic Keyboard
iPad M1 2021
```

#### MacBook Models
```
MacBook Pro 14" M3
MacBook Pro 16" M1
MacBook Pro 16" M3
Generic MacBook variants
```

#### Apple Watch
```
Apple Watch Series 4
Apple Watch Ultra
```

#### Display Devices
```
iMac variants
Studio Display (inferred)
XDR Display (inferred)
Generic monitors
```

### Device Combinations
**Family Presets:**
```
Family iPhoneDown Macbook
Family iPhoneFloatX Macbook
Family iPhoneOut Macbook
Family iPhoneUp Macbook
Family iPhoneUp45 Macbook
iPhone (down) + Macbook
```

### Device Metadata System
**Reference:** `DeviceMetadata.swift` (mentioned in README)
**Purpose:**
- Device type detection (laptop, desktop, monitor, phone, tablet)
- Aspect ratio calculations
- Screen size definitions
- Bezel measurements

### Device Recording
**Feature:** Mirror iPhone or iPad
**Feature:** Record iPhone or iPad
**Technology:** CoreMediaIO (live capture)
**Camera Permission:** Required (NSCameraUsageDescription)

---

## 8. Export & Rendering System

### Export Formats

#### Video Export
**Codecs:**
```
AVVideoCodecType (system-defined)
H.264/H.265 support
ProRes (likely)
```

**Container Formats:**
```
MOV (QuickTime)
MP4 (MPEG-4)
```

**Features:**
- Hardware-accelerated encoding (VideoToolbox)
- Transparency support (alpha channel)
- Custom resolution
- Frame rate control
- Bitrate settings

#### Image Export
**Formats:**
```
PNG (primary)
JPEG
TIFF (inferred)
```

**Features:**
- High-resolution (2x Retina or higher)
- Transparency support
- Batch export ("Snapshot all iPhone sizes")

#### Progressive Web App (PWA)
**Module:** `ExportToPWA.swift`
**Purpose:** Export interactive web-based mockups

### Rendering Pipeline

#### Classes & Components
```
RotatoRenderer              - Main renderer
StyrosteelRenderer         - Custom rendering engine
MovieRenderer              - Video generation
MovieRendererDelegate      - Render callbacks
MaterialContentsRenderer   - Material/texture system
MaterialContentsRendererDelegate
RenderConfigHostingController - Settings UI
PreRenderConfigDelegate    - Pre-render hooks
RenderConfig               - Configuration data
RenderSizePicker           - Resolution selector
RenderMode                 - Render type enum
RenderTimer                - Performance tracking
VideoEditor                - Post-processing
```

#### Content Window Renderer
**Feature:** Automatic window-style rendering
**Logic:**
- Detects laptop/desktop devices
- Compares aspect ratios (content vs screen)
- Renders content in window chrome if mismatch >10%
- Applies 5% margins, rounded corners
- 2x resolution for Retina quality
- Black background (desktop simulation)

**Configuration:**
```swift
ContentWindowConfig.isEnabled
ContentWindowConfig.marginPercentage = 0.05
ContentWindowConfig.cornerRadiusPercentage = 0.015
ContentWindowConfig.backgroundColor = NSColor.black
```

**Integration Points:**
- `CanvasViewController.swift` line 848-852 (drag & drop)
- `CanvasViewController.swift` line 534-538 (programmatic)

### Video Processing
```
VidWriter.swift            - Video file writer
VideoDataPoints           - Metadata tracking
VideoThumbnailLine        - Timeline preview
TransparencyVideoPlayer   - Alpha channel playback
TransparencyVideoPlayerView
VideoCodingKeys           - Serialization
VideoContainer            - Format abstraction
VideoModeView             - UI for video settings
```

---

## 9. Third-Party Integrations

### Figma Integration

#### Components
```
FigmaServer.swift             - Local HTTP server
FigmaServerDelegate           - Server callbacks
FigmaServerDataCollector      - Data aggregation
FigmaController               - Main controller
FigmaControllerDelegate       - Controller callbacks
FigmaPhoneController          - Device sync
FigmaPhoneControllerDelegate
FigmaPluginAuth               - Authentication
FigmaPayload                  - Data transfer format
FigmaRenderer                 - Figma → SceneKit
FigmaRendererDelegate
FigmaRotatoHandler            - Request handler
RotatoCRMFigma                - CRM integration
```

#### How It Works
1. **Plugin Bridge:** Local HTTP server receives data from Figma plugin
2. **Authentication:** FigmaPluginAuth handles secure connection
3. **Payload Transfer:** FigmaPayload serializes design data
4. **Rendering:** FigmaRenderer converts Figma frames to 3D scenes
5. **Device Sync:** FigmaPhoneController maps designs to device screens

**API Endpoints:**
```
app.otato.rotato.figma
https://account.rotato.app
https://app.rotato.app/api/template
```

### Sketch Integration

#### Components
```
SketchArtboard.swift          - Artboard importer
SketchArtboardDelegate        - Import callbacks
SketchLayer                   - Layer parsing
```

#### Workflow
1. Import `.sketch` files
2. Parse artboards as SketchArtboard objects
3. Extract layers (SketchLayer)
4. Map to device screens

### Lottie/BodyMovin Support

#### Components
```
BodyMovinTypes.swift          - Type definitions
BodyMovinExport              - Export to Lottie JSON
```

**Purpose:** Animated vector graphics on device screens

**Features:**
- Import Lottie JSON animations
- Render on device screens
- Export scenes as Lottie

**UI:** `LottieModeView` - Lottie playback controls

---

## 10. Cloud & API Infrastructure

### AWS Integration

#### S3 Storage
**SDK:** `aws-sdk-swift_AWSS3.bundle`
**Purpose:**
- Template downloads: `https://in-app-templates-mac.rotato.app/rotato-templates`
- Device bundle hosting
- Asset delivery

**Deployment:** `rotato-files` on Cloudflare R2 (S3-compatible)

#### Endpoints
```
https://app.rotato.app/api/template
https://app.rotato.app/api/paddle/check-license/2
https://account.rotato.app
```

### Cloudflare R2
**Storage:** Rotato-files bucket
**Purpose:** Public asset distribution (S3-compatible API)

### Update Infrastructure
**Update Feed:** `https://download.rota.to/appcast.xml`
**Format:** Sparkle appcast (XML)
**Signature:** EdDSA (public key in Info.plist)

---

## 11. Licensing & Monetization

### Paddle Integration

#### Purchase Flow
1. **Product Window:** `PADProductWindow.nib` - Main purchase dialog
2. **Checkout:** `PADCheckoutWindow.nib` - Payment form
3. **Activation:** `PADActivateWindow.nib` - License entry
4. **Validation:** Remote check via Paddle API

#### License Management
**Endpoint:** `https://app.rotato.app/api/paddle/check-license/2`

**States:**
- Trial (PADProductNoTrialWindow for no-trial variant)
- Active
- Expired (expiredInfo.nib, expiredLicenseVC.nib)

**UI Components:**
- `PurchaseWindow.nib` (in-app purchase)
- `licenseActivation.nib` (manual activation)
- `licenseInfoVC.nib` (license details)

### Trial System
**Features:**
- Trial period management
- Watermarks for free users (`freetag.png`, `customFreeTag.png`)
- Feature restrictions (likely)
- Multiple instances prohibited (LSMultipleInstancesProhibited: true)

### Watermarking
**Free Version:**
- `freetag.png` - Standard watermark
- `customFreeTag.png` - Custom watermark variant

**Location in Scene:**
- Applied via `RotatoTag.scn`
- Rendered as part of 3D scene

---

## 12. Security & Privacy

### Privacy Declarations

#### Camera Access
**Description:** "Live capture of an iOS device's screen"
**Purpose:** Device mirroring via CoreMediaIO

#### File System Access
**Documents:** "Save Rotato templates and documents"
**Downloads:** "Enable Rotato to save files directly to Downloads"

#### Data Collection
**Tracking:** Disabled (NSPrivacyTracking: false)
**Domains:** None specified
**Collected Data:** None

#### API Access (AWS SDK)
**Type:** File Timestamp (NSPrivacyAccessedAPICategoryFileTimestamp)
**Reason:** 0A2A.1 (standard file operations)

### Code Signing & Notarization
**Hardened Runtime:** Enabled
**Entitlements:** Standard app sandbox (inferred)
**Notarization:** Apple-notarized
**Sealed Resources:** 117 files, 13 rules

### Network Security
- HTTPS for all API calls
- EdDSA signature verification (Sparkle updates)
- Secure license validation (Paddle)

---

## 13. Advanced Features

### AppleScript Support
**File:** `startScreenRecording.scpt`
**Purpose:** Automation via AppleScript
**Capability:** Start screen recording programmatically

### Drag & Drop
**Implementation:** `FilePromiseDraggable.swift`
**Support:**
- Image files
- Video files
- Folders (batch import)
- Inter-app dragging

### User Notifications
**Framework:** UserNotifications.framework
**Purpose:** Export completion alerts, update notifications

### WebKit Integration
**Purpose:**
- Email capture form (`EmailAskerVC + WKScriptMessageHandler.swift`)
- Web-based UI components
- OAuth flows (possible)

### System Information
**Module:** `Sysctl.swift`
**Purpose:** System capabilities detection, hardware profiling

**External Library:** SystemKit (v0.0.5)
**Copyright:** © 2014 beltex
**Type:** Framework (FMWK)

---

## 14. File Structure & Organization

### Top-Level Bundle Structure
```
Rotato.app/
├── Contents/
│   ├── Info.plist                 - Main app metadata
│   ├── PkgInfo                    - Type/creator codes (APPL)
│   ├── MacOS/
│   │   └── Rotato                 - Main executable (ARM64, 9MB)
│   ├── Resources/                 - 115 files
│   │   ├── Assets.car             - Compiled asset catalog (11MB)
│   │   ├── default.metallib       - Metal shaders
│   │   ├── transform.usdz         - AR/3D model
│   │   ├── *.keyframes            - 11 animation presets
│   │   ├── *.mp4                  - Animation previews
│   │   ├── *.storyboardc/         - 7 compiled storyboards
│   │   ├── *.nib                  - Individual NIB files (3x)
│   │   ├── *.otf                  - Custom fonts (2x)
│   │   ├── *.scpt                 - AppleScript
│   │   ├── README.md              - Feature documentation
│   │   ├── SharedResources/       - Shared assets
│   │   └── *.bundle/              - 4 framework resources
│   ├── Frameworks/
│   │   ├── Paddle.framework/      - Payment SDK
│   │   └── Sparkle.framework/     - Auto-update
│   └── _CodeSignature/
│       └── CodeResources          - Signature manifest
```

### Shared Resources Structure
```
SharedResources/
├── art.scnassets/
│   ├── Master/
│   │   ├── MasterScene.scn
│   │   ├── RotatoTag.scn
│   │   ├── Scenes/
│   │   │   └── Custom Model.scn
│   │   └── Animation Masters/
│   │       └── defaultKeyframes.keyframes
│   └── Materials/
│       ├── freetag.png
│       └── customFreeTag.png
├── Audio/
│   └── silent.wav                 - 0-duration audio track
├── Fonts/
│   ├── GT-Walsheim-Regular.otf
│   └── GT-Walsheim-Bold.otf
```

### URL Scheme
**Scheme:** `rotato://`
**Bundle URL:** `app.otato.rotato`
**Purpose:** Deep linking, inter-app communication

---

## 15. Reverse Engineering Insights

### Development Workflow

#### Build System
- **Fastlane:** Automated builds and releases
- **Xcode Cloud:** Likely used for CI/CD
- **Swift Package Manager:** AWS SDK, Smithy dependencies
- **CocoaPods/Carthage:** Paddle, Sparkle (bundled frameworks)

#### Version Control
Evidence suggests:
- Git repository
- Feature-based development (`ContentWindowRenderer/` mentions)
- Documentation in codebase (README.md included in bundle)

### Architecture Patterns

#### Document-Based App
- NSDocument subclass: `Rotato.Document`
- Multiple document windows
- Auto-save support
- Version browsing (macOS native)

#### MVC/MVVM Hybrid
- ViewControllers for UI logic
- SwiftUI views for modern components (NSHostingController instances)
- Reactive programming (Combine framework)
- Delegate patterns throughout

#### Rendering Pipeline
```
Content Input → ContentWindowRenderer → SceneKit Scene →
Metal Shaders → GPU Rendering → Frame Buffer →
VideoToolbox Encoding → Export
```

### Performance Optimizations

#### GPU Acceleration
- Metal compute shaders
- SceneKit GPU-accelerated rendering
- Hardware video encoding (VideoToolbox)
- Metal Performance Shaders

#### Memory Management
- Streaming video export (VidWriter)
- Lazy loading of device models
- Asset catalog for resource management
- Binary plists for fast deserialization

#### File Size Optimization
- Binary property lists (vs XML)
- Compiled storyboards (storyboardc)
- Asset catalog compilation
- Metal shader precompilation (metallib)

### Extensibility

#### Custom Device Models
- "Custom Model.scn" scene
- Device bundle installer format
- Downloadable templates
- User-created keyframes

#### Plugin System
- Figma plugin bridge (local HTTP server)
- Sketch file import
- BodyMovin/Lottie support
- Extensible device metadata

---

## 16. Attack Vectors & Security Analysis

### Potential Vulnerabilities

#### License Validation
- Remote validation: `https://app.rotato.app/api/paddle/check-license/2`
- Could be bypassed with proxy/MitM
- Paddle framework could be hooked

#### Update System
- Sparkle framework (v2.6.0)
- EdDSA signature required (good)
- XML appcast could be poisoned if HTTPS fails

#### File Format Risks
- Binary property lists (untrusted input)
- SceneKit scene files (complex format)
- USDZ files (ZIP-based, could contain malicious content)

#### Network Communications
- HTTP server for Figma integration (local only?)
- AWS S3 requests (template downloads)
- Paddle API calls
- Update checks

### Hardening Measures

#### Apple Security
✅ Hardened Runtime enabled
✅ Notarized by Apple
✅ Code signed with valid Developer ID
✅ Sealed resources verified

#### Sandboxing
- Appears to use limited entitlements
- File system access limited to user-approved locations
- Camera access requires explicit permission

---

## 17. Competitive Analysis Insights

### Unique Selling Points

1. **Native Performance:** 100% Swift, Metal-accelerated
2. **Design Tool Integration:** Figma, Sketch plugins
3. **Animation System:** Keyframe-based with presets
4. **Content-Aware Rendering:** Automatic window framing
5. **Live Device Mirroring:** Real iOS device capture
6. **Professional Export:** Multiple formats, high quality

### Technical Advantages

- **SceneKit vs Unity:** Lighter weight, better macOS integration
- **Metal Shaders:** Custom materials impossible with web-based tools
- **AVFoundation:** Superior video encoding quality
- **Document-Based:** Native macOS workflow

### Market Positioning

**Target Users:**
- App developers (iOS/macOS)
- Product designers
- Marketing teams
- Content creators

**Price Point:** Premium (evident from trial system, Paddle integration)

---

## 18. Reconstruction Considerations

### Critical Components to Replicate

#### Core Engine
1. **SceneKit Scene Manager**
   - Device model loader
   - Animation controller
   - Camera system
   - Lighting rig

2. **Keyframe System**
   - Binary property list serializer
   - Interpolation engine (Interpolation Ease.swift)
   - Timeline editor
   - Preset library

3. **Content Renderer**
   - Image/video texture mapping
   - Aspect ratio detection
   - Window chrome generator
   - Material system

4. **Export Pipeline**
   - Metal shader compilation
   - AVFoundation video writer
   - Frame sequencer
   - Progress reporting

#### UI Components
1. **Canvas View**
   - SceneKit view integration
   - Drag & drop handling
   - Inspector panels
   - Timeline scrubber

2. **Device Selector**
   - Device library browser
   - Preview thumbnails
   - Metadata display

3. **Export Settings**
   - Resolution picker
   - Codec selector
   - Format options
   - Batch export

### Challenging Aspects

#### 3D Asset Creation
- Device models require precision CAD work
- Materials need PBR textures
- Screen bezels must be pixel-perfect
- Proper dimensions for each device

#### Animation System
- Interpolation curves (easing functions)
- Multi-axis transformations
- Device-specific constraints (laptop lid angle, etc.)
- Camera path generation

#### Performance
- Real-time 3D preview
- Smooth timeline scrubbing
- 4K+ rendering without lag
- Memory management for large exports

---

## 19. Technology Stack Summary

### Languages
- **Primary:** Swift 6.0+
- **Shaders:** Metal Shading Language
- **Automation:** AppleScript
- **Data:** Property Lists (XML/Binary)

### Frameworks
- **UI:** AppKit + SwiftUI
- **3D:** SceneKit + Metal
- **Media:** AVFoundation + CoreMedia
- **Networking:** URLSession + AWS SDK
- **Payments:** Paddle SDK
- **Updates:** Sparkle

### Data Formats
- **Documents:** Custom binary (`.rotato`)
- **Animations:** NSKeyedArchiver (`.keyframes`)
- **3D Models:** SceneKit (`.scn`), USDZ
- **Textures:** PNG, JPEG
- **Video:** MOV, MP4

### Cloud Services
- **CDN:** Cloudflare R2
- **Storage:** AWS S3
- **Updates:** Custom server (`download.rota.to`)
- **API:** Custom REST API (`app.rotato.app`)
- **Payment:** Paddle (SaaS billing)

---

## 20. Appendices

### A. File Type Summary

| Extension | Type | Purpose | Format |
|-----------|------|---------|--------|
| `.rotato` | Document | Project file | Binary/Archive |
| `.rotatotemplate` | Template | Scene preset | Package |
| `.keyframes` | Animation | Keyframe data | NSKeyedArchiver |
| `.rotatobundleinstaller` | Installer | Bundle package | Archive |
| `.scn` | 3D Scene | SceneKit scene | Binary Plist |
| `.usdz` | 3D Model | Universal Scene | ZIP |
| `.metallib` | Shaders | Metal library | Compiled |
| `.car` | Assets | Asset catalog | Compiled |
| `.nib` | UI | Interface file | Binary |
| `.storyboardc` | UI | Compiled storyboard | Directory |

### B. Network Endpoints

| URL | Purpose |
|-----|---------|
| `https://download.rota.to/appcast.xml` | Update feed |
| `https://app.rotato.app/api/template` | Template API |
| `https://app.rotato.app/api/paddle/check-license/2` | License check |
| `https://account.rotato.app` | User account |
| `https://in-app-templates-mac.rotato.app/rotato-templates` | Template CDN |

### C. Key Classes (Inferred)

```swift
// Document Model
class Document: NSDocument
class CanvasViewController: NSViewController
class SceneGraphView: SCNView

// Rendering
class RotatoRenderer
class StyrosteelRenderer
class MaterialContentsRenderer
class ContentWindowRenderer

// Animation
class InterpolationEase
struct Keyframe: Codable

// Export
class VidWriter
class MovieRenderer
class VideoEditor

// Integration
class FigmaServer
class FigmaController
class SketchArtboard

// UI
class AddLabelsView: NSView
class DragView: NSView
class RenderConfigHostingController: NSHostingController
```

### D. Bundle Identifiers

| Identifier | Component |
|------------|-----------|
| `com.mortenjust.Rendermock` | Main app |
| `com.paddle.Paddle` | Paddle SDK |
| `org.sparkle-project.Sparkle` | Sparkle (inferred) |
| `otato.rotato.keyframes` | Keyframe type |
| `otato.rotato.template` | Template type |
| `otato.rotato.bundleinstaller` | Installer type |
| `app.otato.rotato` | URL scheme |

### E. Developer Information

**Company:** Otato GmbH  
**Developer:** Morten Petersen (Team ID: UDGLB23X37)  
**GitHub:** @mortenjust (inferred from paths)  
**Website:** rotato.app (inferred)  
**Support:** account.rotato.app (inferred)

---

## 21. Conclusion

Rotato is a sophisticated, native macOS application that demonstrates expert-level integration of Apple's multimedia frameworks. The architecture is well-designed, with clear separation of concerns, extensible plugin system, and professional-grade rendering pipeline.

### Key Takeaways

1. **Native First:** 100% Swift, leveraging Metal, SceneKit, AVFoundation
2. **Professional Quality:** Hardware-accelerated rendering, high-resolution export
3. **Extensible Design:** Plugin system, custom devices, downloadable templates
4. **Modern Stack:** SwiftUI integration, Combine reactive programming
5. **Cloud-Ready:** AWS S3 integration, API-driven features
6. **Monetization:** Paddle SDK for SaaS billing, trial system

### Reconstruction Difficulty: High

**Reasons:**
- Complex 3D rendering pipeline
- Custom keyframe animation system
- Multiple third-party integrations (Figma, Sketch, Lottie)
- Precise device model creation
- Professional video export quality
- Licensing/payment infrastructure

**Estimated Effort:** 12-18 months for a single developer, 6-9 months for a team of 3-4.

---

**Document Version:** 1.0  
**Last Updated:** February 10, 2026  
**Analyzed By:** Cursor AI Agent  
**Analysis Method:** Static binary analysis, file system inspection, framework enumeration
