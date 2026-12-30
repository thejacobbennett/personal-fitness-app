# formwise-app

Formwise is an interactive exercise library and weekly training planner. Profiles, bookmarks and workout completion stay in the current browser.

Open index.html directly or run python -m http.server 3000 in this directory. For the smoke test install dependencies with npm ci --legacy-peer-deps and run node test.cjs with Chromium installed.
Photos from https://github.com/yuhonas/free-exercise-db (Unlicense). Anatomy and icons from react-native-body-highlighter and lucide-static, see LICENSES.

## Interactive anatomy

Serve the app over HTTP for 3D. Opening index.html directly uses the diagram. Run npm run build after editing viewer.js. Run node touch-test.cjs and node map-test.cjs against localhost:3000 to check touch interactions and the diagram.

The 3D cartoon viewer builds rounded surfaces from the front and back artwork in react-native-body-highlighter. Side contours are illustrative approximations. See [credits](ATTRIBUTION.md).

Side contours use approximate depth measurements from the CC0 MakeHuman athletic figures. Arms use a separate rounded profile with a relaxed bend. The illustrated muscle boundaries are for exercise navigation, not diagnostic use.

## Exercise library
Run node library-test.cjs to check IDs, image pairs, and muscle coverage. Keep entries in library.js append-only so existing bookmarks resolve. New exercises include movement cues and either a related MuscleWiki demonstration or a clearly labeled external video search.
