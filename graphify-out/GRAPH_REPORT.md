# Graph Report - portfolio  (2026-12-01)

## Corpus Check
- 27 files · ~32,519 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 80 nodes · 152 edges · 12 communities (7 shown, 5 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3efea55c`
- Compare site source against this commit to check for later code changes.
- Regenerate the graph when the site source changes.

## Community Hubs (Navigation)
- Language switching
- Glass surface rendering
- Site navigation
- Page interactions
- Welcome story and biography
- Page interactions
- Card reflections
- Portrait roll
- Page interactions
- Page interactions

## God Nodes (most connected - your core abstractions)
1. `createGlassSurface()` - 7 edges
2. `createLiquidGlass()` - 7 edges
3. `createPortfolioNavigation()` - 7 edges
4. `draw()` - 6 edges
5. `updateGlass()` - 5 edges
6. `queueTilt()` - 5 edges
7. `watchTilt()` - 5 edges
8. `flySkill()` - 5 edges
9. `openSkill()` - 5 edges
10. `bindCards()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `createGlassSurface()` --calls--> `glassPaintWindow()`  [EXTRACTED]
  glass-surface.js → glass-motion.js
- `createGlassSurface()` --calls--> `edgeThickness()`  [EXTRACTED]
  glass-surface.js → glass-spectrum.js
- `draw()` --calls--> `glassPaintWindow()`  [EXTRACTED]
  glass-surface.js → glass-motion.js
- `draw()` --calls--> `edgeThickness()`  [EXTRACTED]
  glass-surface.js → glass-spectrum.js
- `createLiquidGlass()` --calls--> `glassScrollSpeed()`  [EXTRACTED]
  liquid-glass.js → glass-motion.js

## Import Cycles
- None detected.

## Communities (12 total, 5 thin omitted)

### Community 0 - "Language switching"
Cohesion: 0.22
Nodes (6): portfolioGallery, portfolioLocale, portfolioTranslations, portfolioMedia, portfolioPreferences, portfolioStorage

### Community 1 - "Glass surface rendering"
Cohesion: 0.27
Nodes (13): glassPaintWindow(), glassScrollSpeed(), edgeThickness(), prismBands, bandTrace, createGlassSurface(), draw(), createWallpaperTexture() (+5 more)

### Community 2 - "Site navigation"
Cohesion: 0.46
Nodes (7): createPortfolioNavigation(), containingSection(), navigate(), preferHash(), queue(), setActive(), update()

### Community 5 - "Page interactions"
Cohesion: 0.40
Nodes (4): clearFlight(), closeSkill(), flySkill(), untrackPointer()

### Community 7 - "Portrait roll"
Cohesion: 0.80
Nodes (5): mountPortraitRolls(), bindPortraits(), draw(), queue(), setPhoto()

### Community 8 - "Page interactions"
Cohesion: 0.67
Nodes (4): drawTilt(), loadReflection(), queueTilt(), watchTilt()

### Community 9 - "Page interactions"
Cohesion: 1.00
Nodes (3): bindCards(), markSkillDetailsLearned(), openSkill()

## Knowledge Gaps
- **10 isolated node(s):** `portfolioGallery`, `bandTrace`, `lensFinishes`, `portfolioIntroStory`, `portfolioTranslations` (+5 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 21 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Are the 2 inferred relationships involving `createPortfolioNavigation()` (e.g. with `preferHash()` and `queue()`) actually correct?**
  _`createPortfolioNavigation()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `portfolioGallery`, `bandTrace`, `lensFinishes` to the rest of the system?**
  _10 weakly-connected nodes found - possible missing edges._
## Scope

Graphify AST extraction covers the site's JavaScript. HTML and CSS file nodes and explicit resource links come from the checked-in source. See the README for language statistics.

### Integrity checks

- dangling endpoint edges: 0
- missing endpoint edges: 0
- self loop edges: 1
- directed same endpoint collapsed edges: 29
