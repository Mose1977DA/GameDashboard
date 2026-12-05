# Data Dave Games Dashboard

The existing Vercel project serves a static dashboard. The refresh process reads only allowlisted score columns from the private Google Sheet through its authorized connector, then renders a static HTML snapshot. No Sheet ID, connector token, names or notes are needed by the browser. The published dashboard does not read the Sheet directly.

`index.html` is the template. `build-dashboard.js` is a pure function expression taking the template and the three structured score-read results, returning `{html, data}`. The endpoint's current public summary is the `script#snapshot` JSON object so a refresh can skip an unchanged result. Only deploy when all three reads succeed without truncation; if the Sheet grows, use the grid bounds from the metadata endpoint. Keep pinned source until a reviewed upgrade. Do not publish the worksheet or store source rows on Vercel.
