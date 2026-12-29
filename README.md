# Maito

Open-source interactive React components. 252 components, MIT licensed.

Live demos, controls and code: https://maito.dev

## Get a component

With the shadcn CLI, straight from this repo (what you install is the code you read here):

```sh
npx shadcn@latest add https://raw.githubusercontent.com/xzamu-tt/maito-ui/main/r/baseline-line.json
```

Use any name from the list below. Or copy a folder from `components/` into your project. Each folder has its own README with the props.

### Pinned to a commit

A URL with a commit SHA never changes. Pick a commit on GitHub and use its SHA in place of `main` (the shared `maito-tokens` item it depends on still comes from `main`):

```sh
npx shadcn@latest add https://raw.githubusercontent.com/xzamu-tt/maito-ui/<commit-sha>/r/baseline-line.json
```

shadcn copies the source into your project, so you can read every line before you commit it.

### From maito.dev

The same items, with shorter URLs. CI checks that https://maito.dev/r/ serves the same items as `r/` here.

```sh
npx shadcn@latest add https://maito.dev/r/baseline-line.json
```

### The @maito namespace

Map the namespace once in `components.json`:

```json
{
  "registries": {
    "@maito": "https://maito.dev/r/{name}.json"
  }
}
```

Or run:

```sh
npx shadcn@latest registry add @maito=https://maito.dev/r/{name}.json
```

Then install by name:

```sh
npx shadcn@latest add @maito/baseline-line
```

### A fixed version

Every version of every item stays at the same URL and never changes:

```sh
npx shadcn@latest add https://maito.dev/r/v/2.3.0/baseline-line.json
```

The versions are in [CHANGELOG.md](CHANGELOG.md).

## Theme

Components are neutral by default and take their colors from your site. Set one accent; every tint, gradient and focus ring follows. Set it on `:root` or on any wrapper:

```css
:root {
  --maito-accent: #16a34a;
  --maito-accent-2: #0d9488; /* optional second gradient stop */
}
```

The other tokens are `--maito-bg`, `--maito-fg`, `--maito-muted` and `--maito-border`. Dark values apply under `.dark` or `[data-theme="dark"]`.

## Components

- [Baseline Line](components/baseline-line/): Drag. [Live](https://maito.dev/components/baseline-line)
- [Iso Meter](components/iso-meter/): Slide. [Live](https://maito.dev/components/iso-meter)
- [Stacked Bars](components/basket-chart/): Slide. [Live](https://maito.dev/components/basket-chart)
- [Chapter Strip](components/audiobook-player/): Drag. [Live](https://maito.dev/components/audiobook-player)
- [Iso Heatmap](components/iso-heatmap/): Press. [Live](https://maito.dev/components/iso-heatmap)
- [Time Scrub Headline](components/time-scrub-headline/): Drag. [Live](https://maito.dev/components/time-scrub-headline)
- [Thermal Map](components/thermal-map/): Press. [Live](https://maito.dev/components/thermal-map)
- [Variant Tile Picker](components/variant-tile-picker/): Press. [Live](https://maito.dev/components/variant-tile-picker)
- [Tether Select](components/tether-select/): Press. [Live](https://maito.dev/components/tether-select)
- [Coloring Progress](components/coloring-progress/): Press. [Live](https://maito.dev/components/coloring-progress)
- [Crayon Correction](components/crayon-correction/): Press. [Live](https://maito.dev/components/crayon-correction)
- [Darkroom Skeleton](components/darkroom-skeleton/): Press. [Live](https://maito.dev/components/darkroom-skeleton)
- [Depth Field List](components/depth-field-list/): Drag. [Live](https://maito.dev/components/depth-field-list)
- [Dig History](components/dig-history/): Drag. [Live](https://maito.dev/components/dig-history)
- [Evaporating Trial](components/evaporating-trial/): Press. [Live](https://maito.dev/components/evaporating-trial)
- [Focus Pull Filter](components/focus-pull-filter/): Press. [Live](https://maito.dev/components/focus-pull-filter)
- [Glass Word Field](components/glass-word-field/): Press. [Live](https://maito.dev/components/glass-word-field)
- [Graph Paper Planner](components/graph-paper-planner/): Drag. [Live](https://maito.dev/components/graph-paper-planner)
- [Hanging Weight](components/hanging-weight-grid/): Drag. [Live](https://maito.dev/components/hanging-weight-grid)
- [In Flight Undo](components/in-flight-undo/): Press. [Live](https://maito.dev/components/in-flight-undo)
- [Light Drift Inbox](components/light-drift-inbox/): Drag. [Live](https://maito.dev/components/light-drift-inbox)
- [Light Frame Lens](components/light-frame-lens/): Drag. [Live](https://maito.dev/components/light-frame-lens)
- [Load-Bearing Tide](components/load-bearing-tide/): Slide. [Live](https://maito.dev/components/load-bearing-tide)
- [Momentum Number](components/momentum-number/): Press. [Live](https://maito.dev/components/momentum-number)
- [Peeking Drafts](components/peeking-drafts/): Drag. [Live](https://maito.dev/components/peeking-drafts)
- [Peel Forward Stepper](components/peel-forward-stepper/): Drag. [Live](https://maito.dev/components/peel-forward-stepper)
- [Signal Pane](components/signal-pane/): Press. [Live](https://maito.dev/components/signal-pane)
- [Stepped Curtain Timeout](components/stepped-curtain-timeout/): Press. [Live](https://maito.dev/components/stepped-curtain-timeout)
- [Viewfinder Select](components/viewfinder-select/): Drag. [Live](https://maito.dev/components/viewfinder-select)
- [Vogue Frame Tour](components/vogue-frame-tour/): Press. [Live](https://maito.dev/components/vogue-frame-tour)
- [Activity Thread](components/activity-thread/): Hover. [Live](https://maito.dev/components/activity-thread)
- [Activity Tunnel](components/activity-tunnel/): Drag. [Live](https://maito.dev/components/activity-tunnel)
- [Amber Budget](components/amber-budget/): Press. [Live](https://maito.dev/components/amber-budget)
- [Annotated Line Chart](components/annotated-line-chart/): Slide. [Live](https://maito.dev/components/annotated-line-chart)
- [Answering Wall](components/answering-wall/): Press. [Live](https://maito.dev/components/answering-wall)
- [Arch Odometer](components/arch-odometer/): Drag. [Live](https://maito.dev/components/arch-odometer)
- [Arrival Headlight](components/arrival-headlight/): Hover. [Live](https://maito.dev/components/arrival-headlight)
- [Asterisk Permissions](components/asterisk-permissions/): Press. [Live](https://maito.dev/components/asterisk-permissions)
- [Attention Ember](components/attention-ember/): Press. [Live](https://maito.dev/components/attention-ember)
- [Backtrack Board](components/backtrack-board/): Drag. [Live](https://maito.dev/components/backtrack-board)
- [Balance Carousel](components/balance-carousel/): Drag. [Live](https://maito.dev/components/balance-carousel)
- [Ball In Court](components/ball-in-court/): Press. [Live](https://maito.dev/components/ball-in-court)
- [Bend Path](components/bend-path/): Drag. [Live](https://maito.dev/components/bend-path)
- [Blob Mixer](components/blob-mixer/): Drag. [Live](https://maito.dev/components/blob-mixer)
- [Bloom Stack](components/bell-bloom/): Press. [Live](https://maito.dev/components/bell-bloom)
- [Breakaway Ticket](components/breakaway-ticket/): Drag. [Live](https://maito.dev/components/breakaway-ticket)
- [Breathing Folder](components/breathing-folder/): Press. [Live](https://maito.dev/components/breathing-folder)
- [Brim Shade](components/brim-shade/): Press. [Live](https://maito.dev/components/brim-shade)
- [Brow Verdict](components/brow-verdict/): Slide. [Live](https://maito.dev/components/brow-verdict)
- [Burst Check](components/burst-check/): Press. [Live](https://maito.dev/components/burst-check)
- [Calm Bubble](components/calm-bubble/): Press. [Live](https://maito.dev/components/calm-bubble)
- [Canopy Focus Text](components/canopy-focus-text/): Press. [Live](https://maito.dev/components/canopy-focus-text)
- [Capacity Pillars](components/capacity-pillars/): Slide. [Live](https://maito.dev/components/capacity-pillars)
- [Card Toss Toasts](components/card-toss-toasts/): Drag. [Live](https://maito.dev/components/card-toss-toasts)
- [Catalog Slip Pile](components/catalog-slip-pile/): Press. [Live](https://maito.dev/components/catalog-slip-pile)
- [Chip Bunch](components/chip-bunch/): Press. [Live](https://maito.dev/components/chip-bunch)
- [Chrysalis Beacon](components/chrysalis-beacon/): Press. [Live](https://maito.dev/components/chrysalis-beacon)
- [Circuit Filter](components/circuit-filter/): Press. [Live](https://maito.dev/components/circuit-filter)
- [Clean Record Badge](components/clean-record-badge/): Press. [Live](https://maito.dev/components/clean-record-badge)
- [Clearing Glass](components/clearing-glass/): Press. [Live](https://maito.dev/components/clearing-glass)
- [Clearing Search](components/clearing-search/): Press. [Live](https://maito.dev/components/clearing-search)
- [Clone Trail Undo](components/clone-trail-undo/): Drag. [Live](https://maito.dev/components/clone-trail-undo)
- [Cloud Veil Stack](components/cloud-veil-stack/): Drag. [Live](https://maito.dev/components/cloud-veil-stack)
- [Coin Flip Toggle](components/coin-flip-toggle/): Press. [Live](https://maito.dev/components/coin-flip-toggle)
- [Collision Converter](components/collision-converter/): Drag. [Live](https://maito.dev/components/collision-converter)
- [Color Loupe](components/color-loupe/): Drag. [Live](https://maito.dev/components/color-loupe)
- [Condense Stepper](components/condense-form/): Press. [Live](https://maito.dev/components/condense-form)
- [Constellation Search](components/constellation-search/): Slide. [Live](https://maito.dev/components/constellation-search)
- [Cooling Embers](components/cooling-embers/): Press. [Live](https://maito.dev/components/cooling-embers)
- [Corner Door](components/corner-door/): Press. [Live](https://maito.dev/components/corner-door)
- [Cradle Dropzone](components/cradle-dropzone/): Press. [Live](https://maito.dev/components/cradle-dropzone)
- [Credit Tag](components/credit-tag/): Press. [Live](https://maito.dev/components/credit-tag)
- [Cutout Picker](components/cutout-picker/): Press. [Live](https://maito.dev/components/cutout-picker)
- [Day Budget Ribbon](components/day-budget-ribbon/): Slide. [Live](https://maito.dev/components/day-budget-ribbon)
- [Density Switch](components/density-switch/): Press. [Live](https://maito.dev/components/density-switch)
- [Depth Skyline](components/depth-skyline/): Drag. [Live](https://maito.dev/components/depth-skyline)
- [Diagonal Compare](components/diagonal-compare/): Drag. [Live](https://maito.dev/components/diagonal-compare)
- [Die-Cut Sticker](components/die-cut-sticker/): Press. [Live](https://maito.dev/components/die-cut-sticker)
- [Discard Trail](components/discard-trail/): Press. [Live](https://maito.dev/components/discard-trail)
- [Discard Well](components/discard-well/): Drag. [Live](https://maito.dev/components/discard-well)
- [Dive Line Tree](components/dive-line-tree/): Press. [Live](https://maito.dev/components/dive-line-tree)
- [Dog-Ear Step Node](components/dog-ear-step-node/): Drag. [Live](https://maito.dev/components/dog-ear-step-node)
- [Dog-Ear Version Peel](components/dog-ear-version-peel/): Drag. [Live](https://maito.dev/components/dog-ear-version-peel)
- [Dot Rail Progress](components/dot-rail-progress/): Press. [Live](https://maito.dev/components/dot-rail-progress)
- [Draft Sky](components/draft-sky/): Press. [Live](https://maito.dev/components/draft-sky)
- [Drift Countdown](components/drift-countdown/): Drag. [Live](https://maito.dev/components/drift-countdown)
- [Droplet Tab Bar](components/droplet-tab-bar/): Press. [Live](https://maito.dev/components/droplet-tab-bar)
- [Drum Picker](components/drum-picker/): Drag. [Live](https://maito.dev/components/drum-picker)
- [Dye Roll Picker](components/dye-roll-picker/): Drag. [Live](https://maito.dev/components/dye-roll-picker)
- [Eclipse Tour](components/eclipse-tour/): Press. [Live](https://maito.dev/components/eclipse-tour)
- [Effector Lens Calendar](components/effector-lens-calendar/): Hover. [Live](https://maito.dev/components/effector-lens-calendar)
- [Endpaper Balance](components/endpaper-balance/): Press. [Live](https://maito.dev/components/endpaper-balance)
- [Escape Status Pill](components/escape-desk/): Press. [Live](https://maito.dev/components/escape-desk)
- [Etymology Versions](components/etymology-versions/): Drag. [Live](https://maito.dev/components/etymology-versions)
- [Exhale Progress](components/exhale-progress/): Drag. [Live](https://maito.dev/components/exhale-progress)
- [Fabric Roll Slider](components/fabric-roll-slider/): Slide. [Live](https://maito.dev/components/fabric-roll-slider)
- [Facet Heatmap](components/facet-heatmap/): Slide. [Live](https://maito.dev/components/facet-heatmap)
- [Facet Memory Wall](components/facet-memory-wall/): Press. [Live](https://maito.dev/components/facet-memory-wall)
- [Fan Menu](components/sparkle-fan-menu/): Press. [Live](https://maito.dev/components/sparkle-fan-menu)
- [Fan-Out Picker](components/fan-out-picker/): Press. [Live](https://maito.dev/components/fan-out-picker)
- [Fingering Filter](components/fingering-filter/): Press. [Live](https://maito.dev/components/fingering-filter)
- [Flash Freeze Dropzone](components/flash-freeze-dropzone/): Press. [Live](https://maito.dev/components/flash-freeze-dropzone)
- [Flashcard Deck](components/flashcard-deck/): Drag. [Live](https://maito.dev/components/flashcard-deck)
- [Floor Glow](components/floor-glow/): Press. [Live](https://maito.dev/components/floor-glow)
- [Fold-Out Action Panel](components/fold-out-action-panel/): Press. [Live](https://maito.dev/components/fold-out-action-panel)
- [Folio Effort](components/folio-prompt/): Drag. [Live](https://maito.dev/components/folio-prompt)
- [Follow-Along Text](components/follow-along-text/): Press. [Live](https://maito.dev/components/follow-along-text)
- [Frame Break Chart](components/frame-break-chart/): Slide. [Live](https://maito.dev/components/frame-break-chart)
- [Game Track Format Bar](components/game-track-format-bar/): Press. [Live](https://maito.dev/components/game-track-format-bar)
- [Gang Run Grid](components/gang-run-grid/): Press. [Live](https://maito.dev/components/gang-run-grid)
- [Ghost Add Row](components/ghost-add-row/): Press. [Live](https://maito.dev/components/ghost-add-row)
- [Ghost Frame Loader](components/ghost-frame-loader/): Press. [Live](https://maito.dev/components/ghost-frame-loader)
- [Ghost Toasts](components/ghost-toasts/): Drag. [Live](https://maito.dev/components/ghost-toasts)
- [Gilded Heir](components/gilded-heir/): Drag. [Live](https://maito.dev/components/gilded-heir)
- [Graphite Date Sheet](components/graphite-date-sheet/): Press. [Live](https://maito.dev/components/graphite-date-sheet)
- [Groove Scrubber](components/groove-scrubber/): Drag. [Live](https://maito.dev/components/groove-scrubber)
- [Gulp Pipeline](components/gulp-pipeline/): Press. [Live](https://maito.dev/components/gulp-pipeline)
- [Halftone Breath Loader](components/halftone-breath-loader/): Press. [Live](https://maito.dev/components/halftone-breath-loader)
- [Halftone Ledger](components/halftone-ledger/): Slide. [Live](https://maito.dev/components/halftone-ledger)
- [Handle Gauge Calendar](components/handle-gauge-calendar/): Press. [Live](https://maito.dev/components/handle-gauge-calendar)
- [Handshake Loader](components/handshake-loader/): Press. [Live](https://maito.dev/components/handshake-loader)
- [Hatch Loader](components/hatch-loader/): Press. [Live](https://maito.dev/components/hatch-loader)
- [Heat Gauge](components/heat-gauge/): Drag. [Live](https://maito.dev/components/heat-gauge)
- [Heat Ring Phone Field](components/heat-ring-phone-field/): Press. [Live](https://maito.dev/components/heat-ring-phone-field)
- [Heat Share Pill](components/heat-share-pill/): Press. [Live](https://maito.dev/components/heat-share-pill)
- [Homeward Globe](components/homeward-globe/): Drag. [Live](https://maito.dev/components/homeward-globe)
- [Hoop Filters](components/hoop-filters/): Press. [Live](https://maito.dev/components/hoop-filters)
- [Horizon Progress](components/grain-horizon-progress/): Hover. [Live](https://maito.dev/components/grain-horizon-progress)
- [Hotspot Pin](components/hotspot-pin/): Press. [Live](https://maito.dev/components/hotspot-pin)
- [Huddle Presence](components/huddle-presence/): Press. [Live](https://maito.dev/components/huddle-presence)
- [Hug Carousel](components/hug-carousel/): Drag. [Live](https://maito.dev/components/hug-carousel)
- [Hug Filter](components/hug-filter/): Press. [Live](https://maito.dev/components/hug-filter)
- [Index Rearranger](components/index-rearranger/): Drag. [Live](https://maito.dev/components/index-rearranger)
- [Ink Seal Confirm](components/ink-seal-confirm/): Press. [Live](https://maito.dev/components/ink-seal-confirm)
- [Ink Seep Loader](components/ink-seep-loader/): Hover. [Live](https://maito.dev/components/ink-seep-loader)
- [Ink Weight Calendar](components/ink-weight-calendar/): Press. [Live](https://maito.dev/components/ink-weight-calendar)
- [Jargon Tip](components/jargon-tip/): Hover. [Live](https://maito.dev/components/jargon-tip)
- [Journey Ribbon](components/journey-ribbon/): Press. [Live](https://maito.dev/components/journey-ribbon)
- [Keycap Legend](components/keycap-legend/): Press. [Live](https://maito.dev/components/keycap-legend)
- [Kickoff Checklist](components/kickoff-checklist/): Press. [Live](https://maito.dev/components/kickoff-checklist)
- [Landmark Goal](components/landmark-goal/): Press. [Live](https://maito.dev/components/landmark-goal)
- [Lasso Select](components/chalk-lasso/): Drag. [Live](https://maito.dev/components/chalk-lasso)
- [Legible Halo](components/legible-halo/): Press. [Live](https://maito.dev/components/legible-halo)
- [Lens Plan Ribbon](components/lens-plan-ribbon/): Drag. [Live](https://maito.dev/components/lens-plan-ribbon)
- [Lenticular Compare](components/lenticular-compare/): Slide. [Live](https://maito.dev/components/lenticular-compare)
- [Light Pillar QR](components/light-pillar-qr/): Press. [Live](https://maito.dev/components/light-pillar-qr)
- [Light Trail Signature](components/light-trail-signature/): Drag. [Live](https://maito.dev/components/light-trail-signature)
- [Liquid Metric Mosaic](components/liquid-metric-mosaic/): Press. [Live](https://maito.dev/components/liquid-metric-mosaic)
- [Listen Tile](components/listen-tile/): Press. [Live](https://maito.dev/components/listen-tile)
- [Lit Swap Card](components/lit-swap-card/): Press. [Live](https://maito.dev/components/lit-swap-card)
- [Living Digits](components/living-digits/): Press. [Live](https://maito.dev/components/living-digits)
- [Loop Track Dial](components/loop-track-dial/): Drag. [Live](https://maito.dev/components/loop-track-dial)
- [Low Tide Sidebar](components/low-tide-sidebar/): Press. [Live](https://maito.dev/components/low-tide-sidebar)
- [Lucky Pick](components/lucky-pick/): Press. [Live](https://maito.dev/components/lucky-pick)
- [Marbled Book Stack](components/marbled-book-stack/): Press. [Live](https://maito.dev/components/marbled-book-stack)
- [Margin Proof](components/margin-proof/): Press. [Live](https://maito.dev/components/margin-proof)
- [Melt Merge](components/melt-merge/): Drag. [Live](https://maito.dev/components/melt-merge)
- [Mode Dock](components/mode-dock/): Press. [Live](https://maito.dev/components/mode-dock)
- [Moire Filter](components/moire-filter/): Press. [Live](https://maito.dev/components/moire-filter)
- [Money Figure](components/money-figure/): Press. [Live](https://maito.dev/components/money-figure)
- [Mural Brush](components/mural-brush/): Hover. [Live](https://maito.dev/components/mural-brush)
- [Odds Grid](components/odds-grid/): Drag. [Live](https://maito.dev/components/odds-grid)
- [Omakase Branch Tree](components/omakase-branch-tree/): Press. [Live](https://maito.dev/components/omakase-branch-tree)
- [Onion Trail](components/onion-trail/): Slide. [Live](https://maito.dev/components/onion-trail)
- [Paper Gauge Skeleton](components/paper-gauge-skeleton/): Press. [Live](https://maito.dev/components/paper-gauge-skeleton)
- [Paper Overlap Filter](components/paper-overlap-filter/): Drag. [Live](https://maito.dev/components/paper-overlap-filter)
- [Peak Callout Chart](components/peak-callout-chart/): Drag. [Live](https://maito.dev/components/peak-callout-chart)
- [Peek Period Switcher](components/peek-period-switcher/): Press. [Live](https://maito.dev/components/peek-period-switcher)
- [Peek-Over Profile](components/peek-over-profile/): Slide. [Live](https://maito.dev/components/peek-over-profile)
- [Peel Stack](components/peel-stack/): Drag. [Live](https://maito.dev/components/peel-stack)
- [Peel Sticker Card](components/peel-sticker-card/): Drag. [Live](https://maito.dev/components/peel-sticker-card)
- [Pill Splitter](components/peach-splitter/): Press. [Live](https://maito.dev/components/peach-splitter)
- [Pixel Tide Caption](components/pixel-tide-caption/): Press. [Live](https://maito.dev/components/pixel-tide-caption)
- [Pixel Upload Queue](components/pixel-upload-queue/): Press. [Live](https://maito.dev/components/pixel-upload-queue)
- [Pleat History](components/pleat-history/): Slide. [Live](https://maito.dev/components/pleat-history)
- [Plump Sheet](components/plump-sheet/): Drag. [Live](https://maito.dev/components/plump-sheet)
- [Plush Segmented Control](components/plush-segmented-control/): Press. [Live](https://maito.dev/components/plush-segmented-control)
- [Ponder Button](components/ponder-button/): Press. [Live](https://maito.dev/components/ponder-button)
- [Postmark Progress](components/postmark-progress/): Press. [Live](https://maito.dev/components/postmark-progress)
- [Presence Penumbra](components/presence-penumbra/): Press. [Live](https://maito.dev/components/presence-penumbra)
- [Prism Total](components/prism-lens/): Slide. [Live](https://maito.dev/components/prism-lens)
- [Rail Loop](components/rail-loop/): Press. [Live](https://maito.dev/components/rail-loop)
- [Range Capsule](components/range-capsule/): Drag. [Live](https://maito.dev/components/range-capsule)
- [Refraction Beam](components/refraction-beam/): Hover. [Live](https://maito.dev/components/refraction-beam)
- [Relay Grid Loader](components/relay-grid-loader/): Press. [Live](https://maito.dev/components/relay-grid-loader)
- [Relevance Iris](components/relevance-iris/): Press. [Live](https://maito.dev/components/relevance-iris)
- [Reply Chips](components/basket-replies/): Press. [Live](https://maito.dev/components/basket-replies)
- [Riso Ink Meter](components/riso-ink-meter/): Slide. [Live](https://maito.dev/components/riso-ink-meter)
- [Rotation Ring](components/rotation-ring/): Drag. [Live](https://maito.dev/components/rotation-ring)
- [Route Choice](components/route-choice/): Press. [Live](https://maito.dev/components/route-choice)
- [Rule Callout](components/rule-callout/): Slide. [Live](https://maito.dev/components/rule-callout)
- [Satin Wrap Button](components/satin-wrap-button/): Press. [Live](https://maito.dev/components/satin-wrap-button)
- [Scribble Select](components/scribble-select/): Press. [Live](https://maito.dev/components/scribble-select)
- [Scribble Todo](components/scribble-todo/): Press. [Live](https://maito.dev/components/scribble-todo)
- [Section Rail](components/section-rail/): Drag. [Live](https://maito.dev/components/section-rail)
- [Senses Search](components/senses-search/): Press. [Live](https://maito.dev/components/senses-search)
- [Serve Select](components/serve-select/): Drag. [Live](https://maito.dev/components/serve-select)
- [Setup Checklist](components/setup-checklist/): Press. [Live](https://maito.dev/components/setup-checklist)
- [Setup Ring](components/annotated-setup-ring/): Press. [Live](https://maito.dev/components/annotated-setup-ring)
- [Share Splitter](components/share-splitter/): Drag. [Live](https://maito.dev/components/share-splitter)
- [Share Trail](components/share-trail/): Press. [Live](https://maito.dev/components/share-trail)
- [Shore Inbox](components/shore-inbox/): Drag. [Live](https://maito.dev/components/shore-inbox)
- [Signal Tab Carousel](components/signal-tab-carousel/): Slide. [Live](https://maito.dev/components/signal-tab-carousel)
- [Signal Text](components/signal-text/): Press. [Live](https://maito.dev/components/signal-text)
- [Silk Merge](components/silk-merge/): Drag. [Live](https://maito.dev/components/silk-merge)
- [Single-Stroke Hub](components/single-stroke-hub/): Press. [Live](https://maito.dev/components/single-stroke-hub)
- [Slat Reveal](components/slat-reveal/): Press. [Live](https://maito.dev/components/slat-reveal)
- [Snap-Fit List](components/snap-fit-kanban/): Drag. [Live](https://maito.dev/components/snap-fit-kanban)
- [Sparrow Day Sheet](components/sparrow-day-sheet/): Press. [Live](https://maito.dev/components/sparrow-day-sheet)
- [Spotlight Bars](components/spotlight-bars/): Slide. [Live](https://maito.dev/components/spotlight-bars)
- [Spotlight Handoff](components/spotlight-handoff/): Drag. [Live](https://maito.dev/components/spotlight-handoff)
- [Stage Circuit](components/stage-circuit/): Press. [Live](https://maito.dev/components/stage-circuit)
- [Staged Price](components/staged-price/): Press. [Live](https://maito.dev/components/staged-price)
- [Stair Stack Notifications](components/stair-stack-notifications/): Drag. [Live](https://maito.dev/components/stair-stack-notifications)
- [Stale Ghost Loader](components/stale-ghost-loader/): Press. [Live](https://maito.dev/components/stale-ghost-loader)
- [Star Rating](components/star-rating/): Press. [Live](https://maito.dev/components/star-rating)
- [Stride Stepper](components/stride-stepper/): Slide. [Live](https://maito.dev/components/stride-stepper)
- [Suspended Quota](components/suspended-quota/): Press. [Live](https://maito.dev/components/suspended-quota)
- [Sustained Note](components/sustained-note/): Press. [Live](https://maito.dev/components/sustained-note)
- [Syllable Progress](components/syllable-progress/): Press. [Live](https://maito.dev/components/syllable-progress)
- [Task Tray](components/task-tray/): Press. [Live](https://maito.dev/components/task-tray)
- [Thought Hand](components/thought-hand/): Press. [Live](https://maito.dev/components/thought-hand)
- [Thread Connect](components/thread-connect/): Press. [Live](https://maito.dev/components/thread-connect)
- [Tile Avatar](components/tile-avatar/): Press. [Live](https://maito.dev/components/tile-avatar)
- [Tile Fold Accordion](components/tile-fold-accordion/): Press. [Live](https://maito.dev/components/tile-fold-accordion)
- [Tilted Card Wall](components/tilted-card-wall/): Press. [Live](https://maito.dev/components/tilted-card-wall)
- [Tip Deck](components/tip-deck/): Drag. [Live](https://maito.dev/components/tip-deck)
- [Title Bar Field](components/title-bar-field/): Press. [Live](https://maito.dev/components/title-bar-field)
- [Track Switch Visibility](components/track-switch-visibility/): Drag. [Live](https://maito.dev/components/track-switch-visibility)
- [Tractor Beam Select](components/tractor-beam-select/): Press. [Live](https://maito.dev/components/tractor-beam-select)
- [Trail Breadcrumb](components/ice-core-breadcrumb/): Press. [Live](https://maito.dev/components/ice-core-breadcrumb)
- [Trail Number](components/trail-number/): Press. [Live](https://maito.dev/components/trail-number)
- [Train Track Chart](components/train-track-chart/): Press. [Live](https://maito.dev/components/train-track-chart)
- [Tube Rewind](components/tube-rewind/): Drag. [Live](https://maito.dev/components/tube-rewind)
- [Tunnel Render](components/tunnel-render/): Press. [Live](https://maito.dev/components/tunnel-render)
- [Typed Headline](components/ribbon-typed-headline/): Press. [Live](https://maito.dev/components/ribbon-typed-headline)
- [Unboxing Progress](components/unboxing-progress/): Press. [Live](https://maito.dev/components/unboxing-progress)
- [Unplugged Fragment](components/unplugged-fragment/): Press. [Live](https://maito.dev/components/unplugged-fragment)
- [Valve Router](components/valve-router/): Press. [Live](https://maito.dev/components/valve-router)
- [Vein Map](components/vein-map/): Press. [Live](https://maito.dev/components/vein-map)
- [Vine Field](components/vine-form/): Press. [Live](https://maito.dev/components/vine-form)
- [Voice Iris](components/voice-iris/): Press. [Live](https://maito.dev/components/voice-iris)
- [Voice Ring Recorder](components/voice-ring-recorder/): Press. [Live](https://maito.dev/components/voice-ring-recorder)
- [Void Lens](components/void-lens/): Press. [Live](https://maito.dev/components/void-lens)
- [Voxel Seek](components/voxel-seek/): Press. [Live](https://maito.dev/components/voxel-seek)
- [Wake Track](components/wake-track/): Drag. [Live](https://maito.dev/components/wake-track)
- [Watcher Creatures](components/watcher-creatures/): Press. [Live](https://maito.dev/components/watcher-creatures)
- [Watchful Login](components/watchful-login/): Press. [Live](https://maito.dev/components/watchful-login)
- [Week Strip](components/week-strip/): Drag. [Live](https://maito.dev/components/week-strip)
- [Word-Search Picker](components/word-search-picker/): Drag. [Live](https://maito.dev/components/word-search-picker)
- [Zero-G Slide](components/zero-g-slide/): Drag. [Live](https://maito.dev/components/zero-g-slide)
- [Card Fan](components/card-fan/): Press. [Live](https://maito.dev/components/card-fan)

## Contributing

This repo is generated. Read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT, see [LICENSE](LICENSE). The Maito name and logo are not covered by the license.
