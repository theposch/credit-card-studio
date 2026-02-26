# Research Documents
## Background Analysis & Learnings

This folder contains research and analysis documents that informed the design of Credit Card Studio. These are **reference materials** - the actual implementation docs are in the root folder.

---

## 📚 Research Documents

### 1. **ROTATO_TEARDOWN.md**
**Purpose:** Reverse engineering of Rotato macOS app  
**Key Findings:**
- SceneKit + Metal rendering architecture
- Binary property list keyframe format
- Device library structure
- Export pipeline analysis

**Why It Matters:** Understanding how a successful native app works helped inform our web architecture decisions.

### 2. **ROTATO_ANIMATION_ANALYSIS.md**
**Purpose:** Deep dive into Rotato's animation/timeline system  
**Key Findings:**
- Position-based animation workflow
- Block-based timeline (not keyframe-based UI)
- Playhead editing modes (editStart, preview, editEnd)
- Auto-keyframe generation from state diffs

**Why It Matters:** This became the foundation for our animation system design in the PRD.

### 3. **POC_INSIGHTS_AND_LEARNINGS.md**
**Purpose:** Lessons learned from the credit card studio proof of concept  
**Key Findings:**
- React state in animation loops = performance disaster
- Dual state management causes bugs
- Unstable IDs cause rendering issues
- Large monolithic components are unmaintainable

**Why It Matters:** These anti-patterns are explicitly avoided in the PRD and AI_CODING_GUIDE.

### 4. **ARCHITECTURE_IMPROVEMENTS.md**
**Purpose:** Strategic recommendations for credit card-specific features  
**Key Findings:**
- Scope reduction from generic Rotato clone to credit card tool
- Material-first approach
- Credit card-specific features (zones, embossing, network logos)
- Phase 0: Architecture Week before coding

**Why It Matters:** This document shaped the PRD's focus on credit cards instead of generic device mockups.

### 5. **ROTATO_WEB_ARCHITECTURE.md** (Outdated)
**Purpose:** Initial web architecture draft (generic device mockup tool)  
**Status:** ⚠️ Superseded by PRD.md

**Why It's Here:** Original generic architecture before we pivoted to credit card-specific. Kept for historical context.

---

## 🎯 How These Informed the Final Design

### From Rotato Analysis → Our Design
- **Block-based timeline** → Implemented in PRD animation system
- **Position-based workflow** → Core feature in PRD
- **Direct manipulation** → Key UX principle
- **Simple, focused UI** → Design philosophy

### From POC Learnings → Our Architecture
- **No React state for animation** → AnimationEngine uses refs
- **Single source of truth** → Zustand only, no dual state
- **Stable IDs** → All objects use generated UUIDs
- **Component composition** → Max 200 lines per component

### From Architecture Improvements → Our Scope
- **Credit card specific** → Not generic device tool
- **Material-first** → PBR materials are primary feature
- **Simplified animation** → Presets + position-based, not full editor
- **Phase-based implementation** → 4-week MVP plan

---

## 📖 Reading Order (If Curious)

1. **Start:** ROTATO_ANIMATION_ANALYSIS.md (understand the inspiration)
2. **Then:** POC_INSIGHTS_AND_LEARNINGS.md (understand what NOT to do)
3. **Then:** ARCHITECTURE_IMPROVEMENTS.md (understand the strategic pivot)
4. **Finally:** ROTATO_TEARDOWN.md (deep technical details)
5. **Skip:** ROTATO_WEB_ARCHITECTURE.md (outdated, replaced by PRD.md)

---

## 🚫 Don't Use These for Implementation

**Important:** These documents are research and analysis only. For actual implementation:

### Use These Instead:
- **[../README.md](../README.md)** - Project overview
- **[../PRD.md](../PRD.md)** - Complete requirements & architecture
- **[../AI_CODING_GUIDE.md](../AI_CODING_GUIDE.md)** - Quick reference for coding
- **[../ARCHITECTURE_DIAGRAMS.md](../ARCHITECTURE_DIAGRAMS.md)** - Visual diagrams

---

## 📊 Research Impact Summary

| Research Finding | Impact on Design | Document Section |
|------------------|------------------|------------------|
| Position-based animation | Core animation workflow | PRD Section 7 |
| Block timeline UI | Timeline component design | PRD Section 8 |
| React state performance | AnimationEngine architecture | PRD Section 5, 7 |
| Dual state bugs | Single Zustand approach | PRD Section 9 |
| Material focus | Material-first MVP | PRD Section 3, 11 |
| Credit card pivot | Scope reduction | PRD Section 2, 4 |

---

## 🔗 Quick Links

**Implementation Docs (Root Folder):**
- [README.md](../README.md) - Start here
- [PRD.md](../PRD.md) - Full specification
- [AI_CODING_GUIDE.md](../AI_CODING_GUIDE.md) - Code patterns
- [ARCHITECTURE_DIAGRAMS.md](../ARCHITECTURE_DIAGRAMS.md) - Visuals

**Research Docs (This Folder):**
- [ROTATO_ANIMATION_ANALYSIS.md](./ROTATO_ANIMATION_ANALYSIS.md) - Animation deep dive
- [POC_INSIGHTS_AND_LEARNINGS.md](./POC_INSIGHTS_AND_LEARNINGS.md) - Anti-patterns
- [ARCHITECTURE_IMPROVEMENTS.md](./ARCHITECTURE_IMPROVEMENTS.md) - Strategic pivot
- [ROTATO_TEARDOWN.md](./ROTATO_TEARDOWN.md) - Native app analysis
- [ROTATO_WEB_ARCHITECTURE.md](./ROTATO_WEB_ARCHITECTURE.md) - Outdated draft

---

**Status:** Research complete ✅  
**Implementation docs:** Ready for use ✅  
**Next:** Begin Phase 1 implementation
