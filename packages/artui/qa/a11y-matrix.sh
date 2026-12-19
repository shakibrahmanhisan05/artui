#!/bin/sh
# Full axe pass (light, default theme) + full dark pass + sampled passes for other packs/palettes.
set -e
cd "$(dirname "$0")/.."
python3 qa/a11y.py - qa/out/a11y.json > qa/out/a11y.txt 2>&1
python3 qa/a11y.py '{"mode":"dark"}' qa/out/a11y-dark.json > qa/out/a11y-dark.txt 2>&1
SAMPLE="/,/lab,/palettes,/c/SiteHeader,/c/Button,/c/TextField,/c/Select,/c/Tabs,/c/DataTable,/c/Alert,/c/Card,/c/PricingSection,/c/LineChart,/c/Heatmap,/c/Treemap,/c/Badge,/c/Sidebar,/c/BottomNavigationBar,/c/DatePicker,/c/LogViewer,/c/ChatWindow,/c/ProductCard,/c/Hero,/c/FeatureGrid,/c/KpiGrid,/showcase/saas,/showcase/store,/showcase/editorial,/showcase/ai"
# Curated palettes under other packs. Clearing palette/colors makes the gallery expand paletteId afresh.
P='"palette":null,"darkPalette":null,"colors":null,"darkColors":null'
for combo in "neo-brutalist banana-editorial light" "dark-cinematic clubroom-noir-gold dark" "playful-colorful dhaka-rickshaw-art light" "technical-industrial electric-lime-ink dark" "swiss-modernist swiss-grid dark" "organic-botanical mermaid-lagoon light" "editorial eid-emerald-gold dark" "soft-friendly plum-noir-wasabi dark"; do
  set -- $combo
  ROUTES=$SAMPLE python3 qa/a11y.py "{\"style\":\"$1\",\"paletteId\":\"$2\",\"mode\":\"$3\",$P}" "qa/out/a11y-$1-$2-$3.json" > "qa/out/a11y-$1-$2-$3.txt" 2>&1
done
echo matrix-done > qa/out/a11y-matrix.done
