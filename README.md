# formwise-app

Formwise is an interactive exercise library and weekly training planner. Profiles, bookmarks and workout completion stay in the current browser.

Open index.html directly or run python -m http.server 3000 in this directory. For the smoke test install dependencies with npm ci --legacy-peer-deps and run node test.cjs with Chromium installed.
Photos from https://github.com/yuhonas/free-exercise-db (Unlicense). Anatomy and icons from react-native-body-highlighter and lucide-static, see LICENSES.

## Interactive anatomy

Serve the app over HTTP for 3D. Opening index.html directly uses the diagram. Run npm run build after editing viewer.js. Run node touch-test.cjs and node map-test.cjs against localhost:3000 to check touch interactions and the diagram.

The 3D view uses an unmodified adult male teaching model from [Écorché](https://github.com/Charleeh/ecorche) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [attribution](ATTRIBUTION.md). Shared mesh adaptations must retain the license. The figure is for education and cannot diagnose injuries.
