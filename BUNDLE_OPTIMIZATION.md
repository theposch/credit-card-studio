# Bundle Size Optimization Guide

**Current Bundle Size:** 201MB total
- **154MB (77%)** - Textures (PBR maps: color, normal, roughness, metalness, AO, displacement)
- **46MB (23%)** - HDRI files (5 environment presets)
- **1.2MB (0.6%)** - JavaScript (actual code)

**JavaScript bundle is excellent** - only 1.2MB for a Three.js app is well-optimized.

**Problem:** Static assets (textures + HDRI) are bundled upfront, making initial load massive.

---

## 🎯 Optimization Strategies

### Phase 1: Lazy Load Textures (Target: -100MB)

**Current:** All 6 texture presets load on app start
**Goal:** Load textures on-demand when user selects preset

```typescript
// Before (bad)
import goldPaint from './textures/gold-paint-color.jpg'
import metalRoughness from './textures/metal-roughness.jpg'
// ... all maps imported upfront

// After (good)
async function loadTexturePreset(presetId: string) {
  const maps = await import(`./textures/${presetId}/`)
  return maps
}
```

**Implementation:**
1. Move textures to `public/textures/` (already done ✅)
2. Update `textureLoader.ts` to fetch on demand
3. Add loading states in UI
4. Cache loaded textures in memory

**Expected Reduction:** 100-120MB (only load 1-2 presets initially)

---

### Phase 2: Compress HDRI Files (Target: -30MB)

**Current:** Uncompressed .hdr and .exr files (6-21MB each)

**Options:**

#### Option A: Use Pre-Compressed HDRIs
- Download from [Poly Haven](https://polyhaven.com/) in 1K resolution instead of 2K
- 1K resolution: ~2MB per file
- 2K resolution: ~6-8MB per file
- **Savings:** ~30MB

#### Option B: Convert to WebP/AVIF (requires custom loader)
- Use HDR → Tonemapped LDR → WebP/AVIF
- Loses HDR range, but acceptable for environment maps
- **Savings:** ~40MB

#### Option C: Progressive Loading
- Load low-res placeholder (512px) immediately
- Stream high-res in background
- **Savings:** Perceived load time improvement

**Recommendation:** Use Option A (1K HDRIs from Poly Haven)

---

### Phase 3: Optimize Texture Maps (Target: -40MB)

**Current:** 2K textures in PNG/JPG format

**Optimizations:**

1. **Convert Color Maps to WebP/AVIF**
   - PNG → WebP: 70-80% smaller
   - Browser support: 97%+ (Chrome, Edge, Firefox, Safari 16+)
   - **Savings:** ~30-40MB

2. **Compress Normal/Roughness Maps**
   - Use BC5 format (GPU compression)
   - Or reduce resolution to 1K (human eye can't tell difference)
   - **Savings:** ~20MB

3. **Combine Roughness + Metalness + AO**
   - Pack into single RGB texture (R=roughness, G=metalness, B=AO)
   - Reduces HTTP requests and file count
   - **Savings:** Minimal size, big perf gain

**Implementation:**
```bash
# Batch convert to WebP
for img in textures/*-color.jpg; do
  cwebp -q 90 "$img" -o "${img%.jpg}.webp"
done
```

---

### Phase 4: CDN Hosting (Target: -200MB from bundle)

**Move all static assets to CDN:**

```typescript
// vite.config.ts
export default {
  build: {
    assetsInlineLimit: 0, // Don't inline assets
    rollupOptions: {
      external: [
        /\.hdr$/,
        /\.exr$/,
        /textures\//
      ]
    }
  }
}
```

**Update texture loading:**
```typescript
const CDN_BASE = 'https://cdn.example.com/cc-studio'

function getTextureUrl(preset: string, map: string): string {
  return `${CDN_BASE}/textures/${preset}/${map}.webp`
}
```

**Benefits:**
- Bundle size: 201MB → 1.2MB (99% reduction)
- Faster deploys (no asset uploads)
- CDN caching and global distribution
- Can version assets independently

---

### Phase 5: Code Splitting (Target: -0.5MB perceived)

**Current bundles:**
- Canvas3D: 884KB (Three.js + R3F + Drei)
- Main: 326KB (React + Zustand + UI)

**Optimization:**
```typescript
// Lazy load heavy dependencies
const Theatre = lazy(() => import('@theatre/core'))
const PostProcessing = lazy(() => import('@react-three/postprocessing'))

// Route-based splitting (future)
const AnimationEditor = lazy(() => import('./panels/AnimationPanel'))
```

**Expected:** Reduce initial bundle to ~500KB

---

## 📊 Target Bundle Sizes

| Phase | Total Size | Initial Load | Notes |
|-------|------------|--------------|-------|
| **Current** | 201MB | 201MB | All assets bundled |
| **Phase 1** | 80MB | 60MB | Lazy texture loading |
| **Phase 2** | 50MB | 30MB | 1K HDRI + WebP textures |
| **Phase 3** | 30MB | 20MB | Optimized formats |
| **Phase 4** | 1.2MB | 1.2MB | CDN hosting (ideal) |

---

## 🚀 Quick Wins (Do These First)

### 1. Lazy Load Textures (2 hours)
```typescript
// src/stores/textureStore.ts
async loadTexturePreset(presetId: string) {
  // Only load when user clicks preset
  const maps = await loadTexturesFromCDN(presetId)
  // ...
}
```

### 2. Use 1K HDRIs (30 minutes)
Download from Poly Haven:
- Studio_1k.hdr (2MB vs 6MB)
- Docklands_1k.hdr (2MB vs 6MB)
- Metro_1k.hdr (2MB vs 6.5MB)

Replace in `public/hdri/`

### 3. Add Loading States (1 hour)
```tsx
{textureLoading.front.isLoading && (
  <div className="animate-pulse">Loading textures...</div>
)}
```

**Total Time:** 3.5 hours  
**Total Savings:** ~120MB (60% reduction)

---

## 📝 Implementation Checklist

### Phase 1: Lazy Loading
- [ ] Update `textureLoader.ts` to fetch on demand
- [ ] Add loading states to TextureSelector UI
- [ ] Test: Click preset → verify loads → check bundle
- [ ] Cache loaded textures in Zustand store

### Phase 2: HDRI Optimization
- [ ] Download 1K HDRIs from Poly Haven
- [ ] Replace existing files in `public/hdri/`
- [ ] Verify reflections still look good in 3D scene
- [ ] Document source URLs for future updates

### Phase 3: Texture Optimization
- [ ] Convert color maps to WebP (cwebp tool)
- [ ] Reduce normal/roughness to 1K
- [ ] Pack R/M/AO into single texture
- [ ] Update `textureLoader.ts` to handle new formats

### Phase 4: CDN (Future)
- [ ] Choose CDN provider (Cloudflare, AWS CloudFront)
- [ ] Upload assets to CDN
- [ ] Update `TEXTURE_PRESETS` with CDN URLs
- [ ] Test with network throttling
- [ ] Add fallback for CDN failures

---

## 🔬 Measuring Impact

### Before Optimization
```bash
npm run build
du -sh dist/
# Output: 201M
```

### After Each Phase
```bash
npm run build
du -sh dist/
du -sh dist/textures/
du -sh dist/hdri/
du -sh dist/assets/
```

### Lighthouse Audit
```bash
npm run build
npm run preview
lighthouse http://localhost:4173 --view
```

**Target Metrics:**
- Total Bundle: < 10MB
- Time to Interactive: < 3s
- Largest Contentful Paint: < 2.5s

---

## ⚠️ Gotchas

1. **WebP Support:** Safari < 16 doesn't support WebP. Use `<picture>` with fallback:
   ```html
   <picture>
     <source srcset="texture.webp" type="image/webp">
     <img src="texture.jpg" alt="Texture">
   </picture>
   ```

2. **Three.js Texture Loader:** Supports WebP natively, no changes needed

3. **HDRI Format:** Must stay in .hdr or .exr (HDR range required for realistic lighting)

4. **Caching:** Browser caches assets, so test with "Disable cache" in DevTools

5. **CDN CORS:** Must configure CORS headers for texture loading:
   ```js
   Access-Control-Allow-Origin: *
   ```

---

## 📚 References

- [Poly Haven](https://polyhaven.com/) - Free HDRIs (1K, 2K, 4K)
- [cwebp](https://developers.google.com/speed/webp/docs/cwebp) - WebP converter
- [Three.js Texture Docs](https://threejs.org/docs/#api/en/loaders/TextureLoader)
- [Vite Asset Handling](https://vitejs.dev/guide/assets.html)
