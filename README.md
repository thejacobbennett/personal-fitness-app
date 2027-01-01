# Formstead

**Strength starts with understanding.**

**[Open the live app](https://thejacobbennett.github.io/personal-fitness-app/)** · [Run locally](#run-locally)

Formstead helps you learn what to train, how to use unfamiliar gym equipment, and how to fit strength, cardio, and recovery into your week. Pick a muscle on the interactive map to explore **115 exercises, stretches, and mobility drills** across **17 muscle regions**.

![Desktop in light mode with the chest selected on the 3D figure and matching exercises alongside it](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/desktop-light.png)

## Explore a muscle

Tap a muscle once to see what it does and which exercises train it. Tap it again to narrow the focus where available. For example, select **Abdominals**, then **Lower abs** to find movements that bring the pelvis toward the ribs. Upper and lower abs are regions of the same muscle and work together.

Use the labeled diagram to learn muscle names, or rotate the 3D figure to see where they sit. Switch between male and female figures in either view. Filter results by equipment or choose Strength, Stretches, or Mobility.

![Desktop in dark mode with the upper back highlighted on the labeled diagram and related exercises](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/desktop-dark.png)

## Use it at the gym

| 3D view · Light mode | Diagram · Dark mode |
| --- | --- |
| ![Mobile 3D figure with abdominals highlighted](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/mobile-light.png) | ![Mobile rear diagram showing the upper back and surrounding muscles](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/mobile-dark.png) |

Drag sideways to rotate the 3D figure or vertically to reposition it. Pinch to zoom and drag two fingers to pan. Use **Reset** to return to the starting view. The moon or sun button switches themes.

## Learn a movement and plan the week

Open an exercise for setup instructions, form cues, and suggested reps or hold times. The machine chest press guide, for example, explains where to position the handles and how far to lower your elbows. Video links open a related MuscleWiki demonstration or a labeled YouTube search.

In **My plan**, choose your age range, training comfort, and goal to generate a weekly schedule. Mark sessions complete as you go. **Nutrition** and **Guides** cover topics such as protein, pre-workout food, choosing a starting weight, and stretching.

| Machine setup and form · Light mode | Weekly plan · Dark mode |
| --- | --- |
| ![Mobile chest press guide with start and finish photos](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/exercise-light.png) | ![Mobile weekly plan with a full-body session and easy cardio](https://raw.githubusercontent.com/thejacobbennett/personal-fitness-app/main/docs/screenshots/plan-dark.png) |

Your profile, theme, bookmarks, and completion history stay in the current browser. Clearing site data removes them.

The muscle map illustrates approximate training regions. Side contours are modeled from reference figures. The app provides general education for adults. Stop painful movements and seek qualified advice for injuries.

## Run locally

From the repository root, run the following command and open [localhost:3000](http://localhost:3000).

```sh
python3 -m http.server 3000
```

The repository includes the built viewer. Opening `index.html` directly uses the flat diagram. Serve the app over HTTP to load the 3D assets.

### Development and checks

- Install developer dependencies with `npm ci --legacy-peer-deps`. Run `npm run build` after editing `viewer.js`.
- Run `node library-test.cjs` to verify exercise IDs, photo pairs, and muscle coverage. Append new entries to `library.js` to preserve saved exercise IDs.
- With the local server running and Chromium installed at `/usr/bin/chromium`, run `node test.cjs`, `node map-test.cjs`, `node touch-test.cjs`, and `node theme-test.cjs` for browser checks.

### Credits

Exercise photos come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) under the Unlicense. The 3D viewer uses Three.js, front and back artwork from react-native-body-highlighter, and CC0 MakeHuman references. Icons come from Lucide. See [asset credits](ATTRIBUTION.md) and [licenses](LICENSES).
