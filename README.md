# Maito

Open-source interactive React components. 347 components, MIT licensed.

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
- [Cycle Coil](components/cycle-coil/): Drag. [Live](https://maito.dev/components/cycle-coil)
- [Iso Meter](components/iso-meter/): Slide. [Live](https://maito.dev/components/iso-meter)
- [Mascot Stage](components/mascot-stage/): Press. [Live](https://maito.dev/components/mascot-stage)
- [Monogram Tile](components/monogram-tile/): Press. [Live](https://maito.dev/components/monogram-tile)
- [Presence Bowl](components/presence-bowl/): Slide. [Live](https://maito.dev/components/presence-bowl)
- [Shadowbox Card](components/shadowbox-card/): Press. [Live](https://maito.dev/components/shadowbox-card)
- [Stacked Bars](components/basket-chart/): Slide. [Live](https://maito.dev/components/basket-chart)
- [Chapter Strip](components/audiobook-player/): Drag. [Live](https://maito.dev/components/audiobook-player)
- [Iso Heatmap](components/iso-heatmap/): Press. [Live](https://maito.dev/components/iso-heatmap)
- [Time Scrub Headline](components/time-scrub-headline/): Drag. [Live](https://maito.dev/components/time-scrub-headline)
- [Thermal Map](components/thermal-map/): Press. [Live](https://maito.dev/components/thermal-map)
- [Variant Tile Picker](components/variant-tile-picker/): Press. [Live](https://maito.dev/components/variant-tile-picker)
- [Tether Select](components/tether-select/): Press. [Live](https://maito.dev/components/tether-select)
- [Archimedes Estimate](components/archimedes-estimate/): Hover. [Live](https://maito.dev/components/archimedes-estimate)
- [Coloring Progress](components/coloring-progress/): Press. [Live](https://maito.dev/components/coloring-progress)
- [Crayon Correction](components/crayon-correction/): Press. [Live](https://maito.dev/components/crayon-correction)
- [Crayon Fill Loader](components/crayon-fill-loader/): Press. [Live](https://maito.dev/components/crayon-fill-loader)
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
- [Ridgeline Stepper](components/ridgeline-stepper/): Press. [Live](https://maito.dev/components/ridgeline-stepper)
- [Scribble Meter](components/scribble-meter/): Drag. [Live](https://maito.dev/components/scribble-meter)
- [Signal Pane](components/signal-pane/): Press. [Live](https://maito.dev/components/signal-pane)
- [Silk Loom Uploader](components/silk-loom-uploader/): Press. [Live](https://maito.dev/components/silk-loom-uploader)
- [Stepped Curtain Timeout](components/stepped-curtain-timeout/): Press. [Live](https://maito.dev/components/stepped-curtain-timeout)
- [Sticker Undo](components/sticker-undo-sheet/): Drag. [Live](https://maito.dev/components/sticker-undo-sheet)
- [Thermal Print](components/thermal-print/): Press. [Live](https://maito.dev/components/thermal-print)
- [Tower Stepper](components/tower-stepper/): Press. [Live](https://maito.dev/components/tower-stepper)
- [Viewfinder Select](components/viewfinder-select/): Drag. [Live](https://maito.dev/components/viewfinder-select)
- [Vogue Frame Tour](components/vogue-frame-tour/): Press. [Live](https://maito.dev/components/vogue-frame-tour)
- [Access Thread](components/specimen-app-frame/): Press. [Live](https://maito.dev/components/specimen-app-frame)
- [Activity Thread](components/activity-thread/): Hover. [Live](https://maito.dev/components/activity-thread)
- [Activity Tunnel](components/activity-tunnel/): Drag. [Live](https://maito.dev/components/activity-tunnel)
- [Amber Budget](components/amber-budget/): Press. [Live](https://maito.dev/components/amber-budget)
- [Annotated Line Chart](components/annotated-line-chart/): Slide. [Live](https://maito.dev/components/annotated-line-chart)
- [Answering Wall](components/answering-wall/): Press. [Live](https://maito.dev/components/answering-wall)
- [Arch Gauge](components/neon-arch-gauge/): Drag. [Live](https://maito.dev/components/neon-arch-gauge)
- [Arch Odometer](components/arch-odometer/): Drag. [Live](https://maito.dev/components/arch-odometer)
- [Arrival Headlight](components/arrival-headlight/): Hover. [Live](https://maito.dev/components/arrival-headlight)
- [Asterisk Permissions](components/asterisk-permissions/): Press. [Live](https://maito.dev/components/asterisk-permissions)
- [Attention Ember](components/attention-ember/): Press. [Live](https://maito.dev/components/attention-ember)
- [Attentive Drop](components/attentive-drop/): Slide. [Live](https://maito.dev/components/attentive-drop)
- [Backtrack Board](components/backtrack-board/): Drag. [Live](https://maito.dev/components/backtrack-board)
- [Balance Carousel](components/balance-carousel/): Drag. [Live](https://maito.dev/components/balance-carousel)
- [Ball In Court](components/ball-in-court/): Press. [Live](https://maito.dev/components/ball-in-court)
- [Bend Path](components/bend-path/): Drag. [Live](https://maito.dev/components/bend-path)
- [Billow Headline](components/billow-headline/): Press. [Live](https://maito.dev/components/billow-headline)
- [Blink Copy Field](components/blink-copy-field/): Press. [Live](https://maito.dev/components/blink-copy-field)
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
- [Chalk Roll Call](components/chalk-roll-call/): Press. [Live](https://maito.dev/components/chalk-roll-call)
- [Chalk Witness](components/chalk-witness/): Drag. [Live](https://maito.dev/components/chalk-witness)
- [Chip Bunch](components/chip-bunch/): Press. [Live](https://maito.dev/components/chip-bunch)
- [Chrysalis Beacon](components/chrysalis-beacon/): Press. [Live](https://maito.dev/components/chrysalis-beacon)
- [Circuit Filter](components/circuit-filter/): Press. [Live](https://maito.dev/components/circuit-filter)
- [Clean Record Badge](components/clean-record-badge/): Press. [Live](https://maito.dev/components/clean-record-badge)
- [Clearing Glass](components/clearing-glass/): Press. [Live](https://maito.dev/components/clearing-glass)
- [Clearing Search](components/clearing-search/): Press. [Live](https://maito.dev/components/clearing-search)
- [Clock Dial Picker](components/clock-dial-picker/): Drag. [Live](https://maito.dev/components/clock-dial-picker)
- [Clone Trail Undo](components/clone-trail-undo/): Drag. [Live](https://maito.dev/components/clone-trail-undo)
- [Cloud Search](components/cloud-search/): Press. [Live](https://maito.dev/components/cloud-search)
- [Cloud Veil Stack](components/cloud-veil-stack/): Drag. [Live](https://maito.dev/components/cloud-veil-stack)
- [Coin Flip Toggle](components/coin-flip-toggle/): Press. [Live](https://maito.dev/components/coin-flip-toggle)
- [Collision Converter](components/collision-converter/): Drag. [Live](https://maito.dev/components/collision-converter)
- [Color Loupe](components/color-loupe/): Drag. [Live](https://maito.dev/components/color-loupe)
- [Condensation Countdown](components/condensation-countdown/): Press. [Live](https://maito.dev/components/condensation-countdown)
- [Condense Stepper](components/condense-form/): Press. [Live](https://maito.dev/components/condense-form)
- [Confidence Halo](components/confidence-halo/): Press. [Live](https://maito.dev/components/confidence-halo)
- [Connector Grid Meter](components/connector-grid-meter/): Slide. [Live](https://maito.dev/components/connector-grid-meter)
- [Constellation Search](components/constellation-search/): Slide. [Live](https://maito.dev/components/constellation-search)
- [Cooling Embers](components/cooling-embers/): Press. [Live](https://maito.dev/components/cooling-embers)
- [Corner Door](components/corner-door/): Press. [Live](https://maito.dev/components/corner-door)
- [Cradle Dropzone](components/cradle-dropzone/): Press. [Live](https://maito.dev/components/cradle-dropzone)
- [Credit Tag](components/credit-tag/): Press. [Live](https://maito.dev/components/credit-tag)
- [Crescent Quota Moon](components/crescent-quota-moon/): Drag. [Live](https://maito.dev/components/crescent-quota-moon)
- [Curl Scale](components/curl-scale/): Press. [Live](https://maito.dev/components/curl-scale)
- [Curl Upload](components/curl-upload-mane/): Press. [Live](https://maito.dev/components/curl-upload-mane)
- [Cutout Diff](components/cutout-diff/): Press. [Live](https://maito.dev/components/cutout-diff)
- [Cutout Picker](components/cutout-picker/): Press. [Live](https://maito.dev/components/cutout-picker)
- [Day Budget Ribbon](components/day-budget-ribbon/): Slide. [Live](https://maito.dev/components/day-budget-ribbon)
- [Deadline Runway](components/deadline-runway/): Press. [Live](https://maito.dev/components/deadline-runway)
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
- [Drip Queue](components/drip-queue/): Press. [Live](https://maito.dev/components/drip-queue)
- [Droplet Tab Bar](components/droplet-tab-bar/): Press. [Live](https://maito.dev/components/droplet-tab-bar)
- [Drum Picker](components/drum-picker/): Drag. [Live](https://maito.dev/components/drum-picker)
- [Dye Roll Picker](components/dye-roll-picker/): Drag. [Live](https://maito.dev/components/dye-roll-picker)
- [Echo History](components/echo-history/): Press. [Live](https://maito.dev/components/echo-history)
- [Eclipse Tour](components/eclipse-tour/): Press. [Live](https://maito.dev/components/eclipse-tour)
- [Effector Lens Calendar](components/effector-lens-calendar/): Hover. [Live](https://maito.dev/components/effector-lens-calendar)
- [Endpaper Balance](components/endpaper-balance/): Press. [Live](https://maito.dev/components/endpaper-balance)
- [Escape Status Pill](components/escape-desk/): Press. [Live](https://maito.dev/components/escape-desk)
- [Etymology Versions](components/etymology-versions/): Drag. [Live](https://maito.dev/components/etymology-versions)
- [Event Horizon Bin](components/event-horizon-bin/): Press. [Live](https://maito.dev/components/event-horizon-bin)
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
- [Gaze Citations](components/gaze-citations/): Press. [Live](https://maito.dev/components/gaze-citations)
- [Gel Window Lens](components/gel-window-lens/): Drag. [Live](https://maito.dev/components/gel-window-lens)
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
- [Ink Promise Empty State](components/ink-promise-empty-state/): Press. [Live](https://maito.dev/components/ink-promise-empty-state)
- [Ink Seal Confirm](components/ink-seal-confirm/): Press. [Live](https://maito.dev/components/ink-seal-confirm)
- [Ink Seep Loader](components/ink-seep-loader/): Hover. [Live](https://maito.dev/components/ink-seep-loader)
- [Ink Weight Calendar](components/ink-weight-calendar/): Press. [Live](https://maito.dev/components/ink-weight-calendar)
- [Jargon Tip](components/jargon-tip/): Hover. [Live](https://maito.dev/components/jargon-tip)
- [Jelly Lens](components/jelly-lens/): Drag. [Live](https://maito.dev/components/jelly-lens)
- [Journey Ribbon](components/journey-ribbon/): Press. [Live](https://maito.dev/components/journey-ribbon)
- [Keycap Legend](components/keycap-legend/): Press. [Live](https://maito.dev/components/keycap-legend)
- [Kickoff Checklist](components/kickoff-checklist/): Press. [Live](https://maito.dev/components/kickoff-checklist)
- [Landmark Goal](components/landmark-goal/): Press. [Live](https://maito.dev/components/landmark-goal)
- [Lasso Select](components/chalk-lasso/): Drag. [Live](https://maito.dev/components/chalk-lasso)
- [Lava Queue](components/lava-queue/): Press. [Live](https://maito.dev/components/lava-queue)
- [Legible Halo](components/legible-halo/): Press. [Live](https://maito.dev/components/legible-halo)
- [Length Whisker](components/length-whisker/): Press. [Live](https://maito.dev/components/length-whisker)
- [Lens Plan Ribbon](components/lens-plan-ribbon/): Drag. [Live](https://maito.dev/components/lens-plan-ribbon)
- [Lenticular Compare](components/lenticular-compare/): Slide. [Live](https://maito.dev/components/lenticular-compare)
- [Lettered Level Meter](components/lettered-level-meter/): Press. [Live](https://maito.dev/components/lettered-level-meter)
- [Light Pillar QR](components/light-pillar-qr/): Press. [Live](https://maito.dev/components/light-pillar-qr)
- [Light Trail Signature](components/light-trail-signature/): Drag. [Live](https://maito.dev/components/light-trail-signature)
- [Lightbar Dialog](components/lightbar-dialog/): Press. [Live](https://maito.dev/components/lightbar-dialog)
- [Liquid Metric Mosaic](components/liquid-metric-mosaic/): Press. [Live](https://maito.dev/components/liquid-metric-mosaic)
- [Listen Tile](components/listen-tile/): Press. [Live](https://maito.dev/components/listen-tile)
- [Lit Swap Card](components/lit-swap-card/): Press. [Live](https://maito.dev/components/lit-swap-card)
- [Living Digits](components/living-digits/): Press. [Live](https://maito.dev/components/living-digits)
- [Loop Track Dial](components/loop-track-dial/): Drag. [Live](https://maito.dev/components/loop-track-dial)
- [Loose Plate Trial](components/loose-plate-trial/): Press. [Live](https://maito.dev/components/loose-plate-trial)
- [Low Tide Sidebar](components/low-tide-sidebar/): Press. [Live](https://maito.dev/components/low-tide-sidebar)
- [Lucky Pick](components/lucky-pick/): Press. [Live](https://maito.dev/components/lucky-pick)
- [Marbled Book Stack](components/marbled-book-stack/): Press. [Live](https://maito.dev/components/marbled-book-stack)
- [Margin Proof](components/margin-proof/): Press. [Live](https://maito.dev/components/margin-proof)
- [Melt Merge](components/melt-merge/): Drag. [Live](https://maito.dev/components/melt-merge)
- [Mirrorball Picker](components/mirrorball-picker/): Drag. [Live](https://maito.dev/components/mirrorball-picker)
- [Misregister](components/misregister/): Slide. [Live](https://maito.dev/components/misregister)
- [Mode Dock](components/mode-dock/): Press. [Live](https://maito.dev/components/mode-dock)
- [Moire Filter](components/moire-filter/): Press. [Live](https://maito.dev/components/moire-filter)
- [Money Figure](components/money-figure/): Press. [Live](https://maito.dev/components/money-figure)
- [Mural Brush](components/mural-brush/): Hover. [Live](https://maito.dev/components/mural-brush)
- [Nap Guard](components/nap-guard/): Press. [Live](https://maito.dev/components/nap-guard)
- [Napkin Map](components/napkin-map/): Press. [Live](https://maito.dev/components/napkin-map)
- [Neon Turn Sign](components/neon-turn-sign/): Press. [Live](https://maito.dev/components/neon-turn-sign)
- [Nigiri Tray](components/nigiri-tray/): Press. [Live](https://maito.dev/components/nigiri-tray)
- [Odds Grid](components/odds-grid/): Drag. [Live](https://maito.dev/components/odds-grid)
- [Omakase Branch Tree](components/omakase-branch-tree/): Press. [Live](https://maito.dev/components/omakase-branch-tree)
- [Onion Trail](components/onion-trail/): Slide. [Live](https://maito.dev/components/onion-trail)
- [Open Chest KPI](components/open-chest-kpi/): Press. [Live](https://maito.dev/components/open-chest-kpi)
- [Orbit Brackets](components/orbit-brackets/): Press. [Live](https://maito.dev/components/orbit-brackets)
- [Pace Slider](components/pace-slider/): Slide. [Live](https://maito.dev/components/pace-slider)
- [Pace Streaks](components/pace-streaks/): Press. [Live](https://maito.dev/components/pace-streaks)
- [Paper Gauge Skeleton](components/paper-gauge-skeleton/): Press. [Live](https://maito.dev/components/paper-gauge-skeleton)
- [Paper Overlap Filter](components/paper-overlap-filter/): Drag. [Live](https://maito.dev/components/paper-overlap-filter)
- [Peak Callout Chart](components/peak-callout-chart/): Drag. [Live](https://maito.dev/components/peak-callout-chart)
- [Peek Period Switcher](components/peek-period-switcher/): Press. [Live](https://maito.dev/components/peek-period-switcher)
- [Peek-Over Profile](components/peek-over-profile/): Slide. [Live](https://maito.dev/components/peek-over-profile)
- [Peeker Alerts](components/peeker-alerts/): Press. [Live](https://maito.dev/components/peeker-alerts)
- [Peel Stack](components/peel-stack/): Drag. [Live](https://maito.dev/components/peel-stack)
- [Peel Sticker Card](components/peel-sticker-card/): Drag. [Live](https://maito.dev/components/peel-sticker-card)
- [Pending Puddle](components/pending-puddle/): Press. [Live](https://maito.dev/components/pending-puddle)
- [Perched Permission](components/perched-permission/): Press. [Live](https://maito.dev/components/perched-permission)
- [Pile Counter](components/pile-counter/): Press. [Live](https://maito.dev/components/pile-counter)
- [Pill Splitter](components/peach-splitter/): Press. [Live](https://maito.dev/components/peach-splitter)
- [Pixel Tide Caption](components/pixel-tide-caption/): Press. [Live](https://maito.dev/components/pixel-tide-caption)
- [Pixel Upload Queue](components/pixel-upload-queue/): Press. [Live](https://maito.dev/components/pixel-upload-queue)
- [Pleat History](components/pleat-history/): Slide. [Live](https://maito.dev/components/pleat-history)
- [Plump Sheet](components/plump-sheet/): Drag. [Live](https://maito.dev/components/plump-sheet)
- [Plush Segmented Control](components/plush-segmented-control/): Press. [Live](https://maito.dev/components/plush-segmented-control)
- [Ponder Button](components/ponder-button/): Press. [Live](https://maito.dev/components/ponder-button)
- [Postmark Progress](components/postmark-progress/): Press. [Live](https://maito.dev/components/postmark-progress)
- [Presence Penumbra](components/presence-penumbra/): Press. [Live](https://maito.dev/components/presence-penumbra)
- [Press Proof Image](components/press-proof-image/): Press. [Live](https://maito.dev/components/press-proof-image)
- [Print Stack](components/print-stack/): Drag. [Live](https://maito.dev/components/print-stack)
- [Prism Total](components/prism-lens/): Slide. [Live](https://maito.dev/components/prism-lens)
- [Projection Cursor](components/projection-cursor/): Press. [Live](https://maito.dev/components/projection-cursor)
- [Quadrant Bloom](components/quadrant-bloom/): Press. [Live](https://maito.dev/components/quadrant-bloom)
- [Quest Card](components/quest-card/): Press. [Live](https://maito.dev/components/quest-card)
- [Quota Mouth](components/quota-mouth/): Press. [Live](https://maito.dev/components/quota-mouth)
- [Rail Loop](components/rail-loop/): Press. [Live](https://maito.dev/components/rail-loop)
- [Range Capsule](components/range-capsule/): Drag. [Live](https://maito.dev/components/range-capsule)
- [Redaction Veil](components/redaction-veil/): Press. [Live](https://maito.dev/components/redaction-veil)
- [Refraction Beam](components/refraction-beam/): Hover. [Live](https://maito.dev/components/refraction-beam)
- [Relay Grid Loader](components/relay-grid-loader/): Press. [Live](https://maito.dev/components/relay-grid-loader)
- [Relay Hairlines](components/relay-hairlines/): Press. [Live](https://maito.dev/components/relay-hairlines)
- [Relay Pillars](components/relay-pillars/): Press. [Live](https://maito.dev/components/relay-pillars)
- [Relay River](components/relay-river/): Drag. [Live](https://maito.dev/components/relay-river)
- [Relevance Iris](components/relevance-iris/): Press. [Live](https://maito.dev/components/relevance-iris)
- [Reply Chips](components/basket-replies/): Press. [Live](https://maito.dev/components/basket-replies)
- [Rewind Roll Toast](components/rewind-roll-toast/): Press. [Live](https://maito.dev/components/rewind-roll-toast)
- [Ripeness Dial](components/ripeness-dial/): Slide. [Live](https://maito.dev/components/ripeness-dial)
- [Riso Crop Picker](components/riso-crop-picker/): Drag. [Live](https://maito.dev/components/riso-crop-picker)
- [Riso Ink Meter](components/riso-ink-meter/): Slide. [Live](https://maito.dev/components/riso-ink-meter)
- [Rotating Dial Stepper](components/rotating-triptych-stepper/): Drag. [Live](https://maito.dev/components/rotating-triptych-stepper)
- [Rotation Ring](components/rotation-ring/): Drag. [Live](https://maito.dev/components/rotation-ring)
- [Route Choice](components/route-choice/): Press. [Live](https://maito.dev/components/route-choice)
- [Rule Callout](components/rule-callout/): Slide. [Live](https://maito.dev/components/rule-callout)
- [Satin Wrap Button](components/satin-wrap-button/): Press. [Live](https://maito.dev/components/satin-wrap-button)
- [Scissor Cutout](components/scissor-cutout-tour/): Press. [Live](https://maito.dev/components/scissor-cutout-tour)
- [Scratch History](components/scratch-history/): Drag. [Live](https://maito.dev/components/scratch-history)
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
- [Stamp Streak](components/stamp-streak/): Press. [Live](https://maito.dev/components/stamp-streak)
- [Star Rating](components/star-rating/): Press. [Live](https://maito.dev/components/star-rating)
- [Star Wave Path](components/star-wave-path/): Press. [Live](https://maito.dev/components/star-wave-path)
- [Status Face](components/status-face/): Slide. [Live](https://maito.dev/components/status-face)
- [Step Ring](components/wrench-ring/): Press. [Live](https://maito.dev/components/wrench-ring)
- [Sticker Reactions](components/sticker-reactions/): Press. [Live](https://maito.dev/components/sticker-reactions)
- [Stilt Chart](components/stilt-chart/): Press. [Live](https://maito.dev/components/stilt-chart)
- [Stride Stepper](components/stride-stepper/): Slide. [Live](https://maito.dev/components/stride-stepper)
- [Sunray Availability](components/sunray-availability/): Drag. [Live](https://maito.dev/components/sunray-availability)
- [Suspended Quota](components/suspended-quota/): Press. [Live](https://maito.dev/components/suspended-quota)
- [Sustained Note](components/sustained-note/): Press. [Live](https://maito.dev/components/sustained-note)
- [Syllable Progress](components/syllable-progress/): Press. [Live](https://maito.dev/components/syllable-progress)
- [Task Tray](components/task-tray/): Press. [Live](https://maito.dev/components/task-tray)
- [Tenure Rings](components/tenure-rings/): Press. [Live](https://maito.dev/components/tenure-rings)
- [Thought Hand](components/thought-hand/): Press. [Live](https://maito.dev/components/thought-hand)
- [Thread Connect](components/thread-connect/): Press. [Live](https://maito.dev/components/thread-connect)
- [Tick Outline](components/tick-outline/): Press. [Live](https://maito.dev/components/tick-outline)
- [Tide Gauge](components/tide-gauge/): Press. [Live](https://maito.dev/components/tide-gauge)
- [Tide Inbox](components/tide-inbox/): Press. [Live](https://maito.dev/components/tide-inbox)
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
- [Unraveling Stripes Countdown](components/unraveling-stripes-countdown/): Press. [Live](https://maito.dev/components/unraveling-stripes-countdown)
- [Valve Router](components/valve-router/): Press. [Live](https://maito.dev/components/valve-router)
- [Vein Map](components/vein-map/): Press. [Live](https://maito.dev/components/vein-map)
- [Vine Field](components/vine-form/): Press. [Live](https://maito.dev/components/vine-form)
- [Vine Thread](components/vine-thread/): Press. [Live](https://maito.dev/components/vine-thread)
- [Voice Iris](components/voice-iris/): Press. [Live](https://maito.dev/components/voice-iris)
- [Voice Ring Recorder](components/voice-ring-recorder/): Press. [Live](https://maito.dev/components/voice-ring-recorder)
- [Void Lens](components/void-lens/): Press. [Live](https://maito.dev/components/void-lens)
- [Voxel Seek](components/voxel-seek/): Press. [Live](https://maito.dev/components/voxel-seek)
- [Wake Track](components/wake-track/): Drag. [Live](https://maito.dev/components/wake-track)
- [Warm-up Frame](components/warm-up-frame/): Hover. [Live](https://maito.dev/components/warm-up-frame)
- [Warp Breadcrumb](components/warp-breadcrumb/): Press. [Live](https://maito.dev/components/warp-breadcrumb)
- [Warp Metric](components/warp-metric/): Hover. [Live](https://maito.dev/components/warp-metric)
- [Watcher Creatures](components/watcher-creatures/): Press. [Live](https://maito.dev/components/watcher-creatures)
- [Watchful Login](components/watchful-login/): Press. [Live](https://maito.dev/components/watchful-login)
- [Water Drop Dial](components/water-drop-dial/): Drag. [Live](https://maito.dev/components/water-drop-dial)
- [Water Level Meter](components/water-level-meter/): Slide. [Live](https://maito.dev/components/water-level-meter)
- [Wedge Slider](components/wedge-slider/): Slide. [Live](https://maito.dev/components/wedge-slider)
- [Week Strip](components/week-strip/): Drag. [Live](https://maito.dev/components/week-strip)
- [Wheatpaste Feed](components/wheatpaste-feed/): Drag. [Live](https://maito.dev/components/wheatpaste-feed)
- [Wind-Up Ring](components/wind-up-ring/): Press. [Live](https://maito.dev/components/wind-up-ring)
- [Wingspan Comparator](components/wingspan-comparator/): Drag. [Live](https://maito.dev/components/wingspan-comparator)
- [Wireframe Lanes](components/wireframe-lanes/): Drag. [Live](https://maito.dev/components/wireframe-lanes)
- [Word-Search Picker](components/word-search-picker/): Drag. [Live](https://maito.dev/components/word-search-picker)
- [Zero-G Slide](components/zero-g-slide/): Drag. [Live](https://maito.dev/components/zero-g-slide)
- [Card Fan](components/card-fan/): Press. [Live](https://maito.dev/components/card-fan)

## Contributing

This repo is generated. Read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT, see [LICENSE](LICENSE). The Maito name and logo are not covered by the license.
