# Garden Snake Game --- Production Specification

## 1. Project Overview

-   **Project:** Garden Snake
-   **Genre:** 2D arcade snake game
-   **Platform:** Browser desktop and mobile
-   **Primary browser target:** Google Chrome
-   **Technology:** HTML5, CSS3, Vanilla JavaScript
-   **Rendering:** HTML DOM elements + CSS Grid; do not use Canvas
-   **Architecture:** Single Page Application (SPA)
-   **Offline support:** Required
-   **Backend:** Not required
-   **Persistence:** `localStorage`
-   **Runtime dependency:** No Node.js, npm, bundler, framework, CDN, or
    external API

The complete game experience must run from one `index.html` page. All
screens and actions are displayed by changing application state and
showing/hiding DOM sections. Do not refresh the page or navigate to
additional HTML pages.

## 2. Core Game Concept

Create a classic Snake game with a garden/grass visual theme.

Required local assets:

``` text
assets/
├── images/
│   ├── grass.png
│   ├── snakeRun.png
│   ├── snakeEat.png
│   └── food.png
└── sounds/
    ├── eat.mp3
    └── gameover.mp3
```

Visual rules: - `grass.png` is the game arena background. - Snake body
segments are CSS-created rounded green squares. Do not use an image for
body segments. - Snake head uses `snakeRun.png` during normal
movement. - Snake head briefly uses `snakeEat.png` when eating food,
then returns to `snakeRun.png`. - `food.png` is the cherry
collectible. - All images and sounds must be stored locally and
preloaded. - Do not load any asset from the internet.

## 3. SPA Screens and Navigation

All screens must be sections or overlays inside `index.html`. Switching
screens must not reload the browser page.

### 3.1 Welcome Screen

When the game first loads, show a welcome screen centered in the
viewport.

Required elements: - Game title and short welcome message. - Username
input. - `Play Game` button at the bottom of the welcome panel. -
`Instruction` button. - Optional display of the player's saved best
score.

Behavior: - The player must enter a username before starting. -
`Play Game` remains disabled while the username is empty or contains
only whitespace. - Trim leading/trailing whitespace before storing the
username. - Set a reasonable maximum username length, for example 20
characters. - After a valid username is entered and `Play Game` is
clicked, show the difficulty selection screen. - Do not start the game
immediately from the welcome screen.

### 3.2 Difficulty Selection Screen

Show three selectable difficulty levels:

  Difficulty     Suggested movement interval
  ------------ -----------------------------
  Easy                  180 ms per grid step
  Medium                130 ms per grid step
  Hard                   90 ms per grid step

These are initial tuning values and may be adjusted after playtesting.

Behavior: - The player selects Easy, Medium, or Hard. - Visually
indicate the selected difficulty. - After selection/confirmation, show a
3-second countdown. - The countdown appears in the center of the
screen. - Start the game automatically when the countdown reaches
zero. - Reset all round-specific state before the countdown begins.

### 3.3 Instruction Screen / Popup

Provide an `Instruction` button on the welcome screen. It opens an
instruction modal or overlay without leaving `index.html`.

The instruction overlay must: - Explain the objective and controls. -
Explain food collection, score, growth, collision, and pause behavior. -
Include an `X` close button. - Close when the `X` button is clicked. -
Optionally close with Escape only when no gameplay pause state would be
confused. - Return to the screen that opened it.

Suggested instructions: - Use W, A, S, and D to control the snake. -
Collect cherries to increase score and grow by one segment. - Avoid
colliding with the snake's own body. - Press Escape to pause or
resume. - The game ends when a fatal collision occurs.

### 3.4 Gameplay Screen

Display: - Game arena with grass background. - Snake head and CSS body
segments. - Cherry food. - `BEST SCORE :` HUD in the upper-left
corner. - `SCORE :` HUD in the upper-right corner. - Current
difficulty. - Optional elapsed time. - Optional pause hint.

HUD visual rules: - BEST SCORE: white background, yellow text. - SCORE:
green background, white text. - On successful food collection, the SCORE
panel briefly receives an outer-glow effect. - Keep HUD outside the grid
movement area so it does not overlap or shift the arena.

### 3.5 Pause Popup

-   Pressing Escape while playing pauses the game.
-   Show a centered pause popup.
-   Stop snake movement and game-time progression while paused.
-   Include a `Continue` button.
-   Pressing Escape again resumes the game.
-   Clicking `Continue` resumes the game.
-   Prevent multiple game loops from being started when resuming.
-   Ignore movement input while paused, except the pause/resume command.

### 3.6 Game Over Popup

When the snake collides with itself or a fatal boundary, stop gameplay
and show a Game Over popup.

Display: - Player username. - Selected difficulty. - Time elapsed. -
Final score. - Best score. - `Save Score` button. - `Leaderboards`
button. - `Play Again` or `Back to Home` action.

The popup must be displayed inside the same `index.html` page.

### 3.7 Leaderboard Screen / Popup

The Leaderboard button opens a leaderboard view without page reload.

For this Snake game, sort saved match records by: 1. Highest score. 2.
Longest snake length. 3. Shortest elapsed time as a tie-breaker.

Display at least: - Rank. - Username. - Difficulty. - Score. - Snake
length. - Elapsed time. - Date/time played.

Provide a close/back action to return to the previous screen.

**Adaptation note:** The reference specification's leaderboard criteria
(walls destroyed, TNT earned, ice cubes obtained) belong to a different
game genre and are not applicable to Snake. Use Snake-specific
statistics instead.

## 4. Gameplay Rules

### 4.1 Starting State

At the beginning of each new round: - Score starts at 0. - Snake starts
with 3 segments. - Snake is positioned near the center of the arena. -
Initial direction is right. - One cherry is spawned on a free grid
cell. - The selected difficulty determines movement interval. - Elapsed
time starts at zero when actual gameplay begins, after countdown. - Load
the saved best score from localStorage.

### 4.2 Player Controls

Primary controls must be W-A-S-D:

  Key      Action
  -------- ----------------
  W        Move up
  A        Move left
  S        Move down
  D        Move right
  Escape   Pause / resume

Control requirements: - W/A/S/D are the primary and documented
controls. - Arrow keys may be supported as optional alternatives, but
are not required. - Prevent browser default behavior where necessary
while playing, such as page scrolling from movement keys. - Do not
intercept typing when the username input is focused. - Ignore movement
input while the game is not in `playing` state. - Prevent an immediate
180-degree reversal when the snake has more than one segment. - Use a
small direction queue to handle rapid key presses predictably. - Support
mobile directional buttons or a D-pad as an additional control method.

### 4.3 Movement and Grid

-   Use integer grid coordinates `{ x, y }`.
-   The head is always the first item in the snake array.
-   The tail is the last item.
-   Move one cell per game tick.
-   The visual cell size must not affect game logic.
-   Use a single game loop controlled by the selected difficulty.
-   Do not create a new interval or animation loop every time the player
    resumes.

### 4.4 Food Collection

When the new head position matches the cherry position: 1. Register
exactly one food collection event. 2. Increase score by the configured
food score value (initially 10 points). 3. Increase snake length by
exactly one segment. 4. Switch head image from `snakeRun.png` to
`snakeEat.png`. 5. Trigger the SCORE panel outer-glow animation. 6. Play
`eat.mp3` if sound is enabled. 7. Spawn a new cherry on an unoccupied
cell. 8. Switch the head image back to `snakeRun.png` after the short
eat animation.

Important: - Do not process the same cherry more than once. - On a food
tick, retain the tail instead of removing it. This creates exactly one
additional segment. - The new food must not spawn on any snake
segment. - Handle the full-board condition safely.

### 4.5 Snake Body

-   Body segments must be generated using HTML elements styled with CSS.
-   Use rounded green square segments.
-   Keep segment size consistent with grid cell dimensions.
-   Use subtle highlight/shadow to separate the snake from the grass.
-   The head is an image element and must not be rendered as a CSS body
    segment.
-   The tail and body may use separate CSS classes for visual polish.
-   Body length must match the snake coordinate array.

### 4.6 Head Direction and Sprite Rotation

Assume the source sprite faces right, then apply: - Right: `0deg` -
Down: `90deg` - Left: `180deg` - Up: `-90deg`

Verify the actual sprite orientation before finalizing rotation values.

The `snakeRun.png` and `snakeEat.png` files should have matching canvas
dimensions and consistent visual alignment to avoid a visible jump
during sprite switching.

### 4.7 Collision and Boundary

Minimum required collision: - Collision with the snake's own body causes
Game Over.

Choose one boundary rule and apply it consistently: - **Recommended
default:** wall collision; crossing the arena boundary causes Game
Over. - Optional alternative: wrap-around; exiting one side enters from
the opposite side.

The selected rule must be explained in the Instruction screen.

When checking collision with the body, account for the tail movement
rule. If the tail moves away during the same tick, entering the previous
tail cell may be allowed unless food is being eaten.

### 4.8 Difficulty

Difficulty changes the snake movement interval:

  Level      Initial interval
  -------- ------------------
  Easy                 180 ms
  Medium               130 ms
  Hard                  90 ms

Use configuration constants. Do not hardcode speed in multiple modules.

Optional future enhancement: gradually increase speed after a defined
score threshold. This is not required for the first production version.

------------------------------------------------------------------------

## 5. Visual and Audio Feedback

### 5.1 Score Glow

When a cherry is eaten: - Add a temporary `.score-eat` class to the
SCORE HUD. - Use CSS outer glow. - Remove the class after the animation
ends. - If another cherry is eaten before the previous animation
finishes, restart the animation safely.

### 5.2 Eat Animation

Sequence: 1. Detect food collision. 2. Update score and snake length
once. 3. Change head image to `snakeEat.png`. 4. Trigger score glow. 5.
Play `eat.mp3`. 6. Return head image to `snakeRun.png`.

Suggested initial duration: 150--250 ms.

### 5.3 Game Over Animation

-   Stop movement immediately.
-   Optionally apply a short hit/shake/fade animation to the snake.
-   Play `gameover.mp3` once.
-   Show Game Over popup after the visual feedback.
-   Avoid repeating the sound or animation from multiple collision
    checks.

### 5.4 Audio

Audio files: - `assets/sounds/eat.mp3` - `assets/sounds/gameover.mp3`

Requirements: - Preload local audio. - Provide a sound on/off setting if
practical. - Respect browser autoplay restrictions: play sounds only
after a user interaction has started the game. - Reset audio playback
position when replaying short effects. - Audio must work offline.

------------------------------------------------------------------------

## 6. SPA State Model

Use one central application state. Suggested screens:

``` text
welcome
instructions
difficulty
countdown
playing
paused
gameover
leaderboard
```

Possible transitions:

``` text
welcome -> instructions -> welcome
welcome -> difficulty
difficulty -> countdown
countdown -> playing
playing -> paused
paused -> playing
playing -> gameover
gameover -> leaderboard
leaderboard -> gameover
gameover -> difficulty
gameover -> welcome
```

All transitions must be handled by JavaScript. Do not use
`window.location`, form submission navigation, or page reload to move
between screens.

Suggested state:

``` js
const appState = {
  screen: "welcome",
  username: "",
  difficulty: "medium",
  score: 0,
  bestScore: 0,
  elapsedSeconds: 0,
  snake: [],
  direction: "right",
  nextDirection: "right",
  food: null,
  isEating: false,
  soundEnabled: true
};
```

Keep game state and UI state logically separated. Do not use DOM text as
the source of truth for score or snake coordinates.

------------------------------------------------------------------------

## 7. Local Storage and Match History

No database or backend is required.

Suggested keys:

``` text
gardenSnake.bestScore
gardenSnake.matchHistory
gardenSnake.settings
```

### 7.1 Best Score

Store the highest score as a number. Update it whenever the current
score exceeds the saved best score.

### 7.2 Match History

Only save a match when the player clicks `Save Score` on the Game Over
popup.

Suggested record:

``` json
{
  "id": "unique-match-id",
  "username": "Player",
  "difficulty": "medium",
  "score": 120,
  "snakeLength": 15,
  "elapsedSeconds": 95,
  "playedAt": "2026-12-12T00:00:00.000Z"
}
```

Requirements: - Generate a unique ID for every saved record. - Prevent
accidental duplicate saves from repeated clicks. - Store records in
`localStorage`. - Handle malformed or missing stored data safely. -
Consider limiting stored match history to a reasonable maximum, such as
the latest 100 records. - The leaderboard is local to the current
browser/device; it is not a global online leaderboard.

### 7.3 Leaderboard Sorting

Sort saved records by: 1. Score descending. 2. Snake length descending.
3. Elapsed time ascending.

If all values tie, use date/time as a stable tie-breaker.

------------------------------------------------------------------------

## 8. Recommended Project Structure

``` text
garden-snake/
├── index.html
├── README.md
├── code.md
├── assets/
│   ├── images/
│   │   ├── grass.png
│   │   ├── snakeRun.png
│   │   ├── snakeEat.png
│   │   └── food.png
│   └── sounds/
│       ├── eat.mp3
│       └── gameover.mp3
├── css/
│   ├── main.css
│   ├── layout.css
│   ├── screens.css
│   ├── arena.css
│   ├── snake.css
│   ├── food.css
│   ├── hud.css
│   └── modal.css
└── js/
    ├── app.js
    ├── config.js
    ├── state.js
    ├── navigation.js
    ├── game-engine.js
    ├── renderer.js
    ├── snake.js
    ├── food.js
    ├── controls.js
    ├── score.js
    ├── storage.js
    ├── leaderboard.js
    └── audio.js
```

All CSS and JS files are local files referenced by `index.html`. This
folder structure does not require a build process.

### Module Responsibilities

  Module             Responsibility
  ------------------ ------------------------------------------------
  `app.js`           Initialize application and connect modules
  `config.js`        Grid dimensions, speed, score values, settings
  `state.js`         Central application and game state
  `navigation.js`    SPA screen transitions and modal visibility
  `game-engine.js`   Game loop, tick, movement, collision
  `renderer.js`      Update DOM positions and visual state
  `snake.js`         Snake coordinates, direction, growth
  `food.js`          Food placement and collection
  `controls.js`      W/A/S/D, Escape, mobile controls
  `score.js`         Current score, best score, HUD
  `storage.js`       localStorage read/write and validation
  `leaderboard.js`   Save match and sort/display leaderboard
  `audio.js`         Preload and play local sound effects

------------------------------------------------------------------------

## 9. HTML Structure

Use a single `index.html` containing all screens:

``` text
<body>
  <main id="app">
    <section id="welcome-screen"></section>
    <section id="instruction-screen"></section>
    <section id="difficulty-screen"></section>
    <section id="countdown-screen"></section>

    <section id="game-screen">
      <header id="game-hud">
        <div id="best-score"></div>
        <div id="current-score"></div>
      </header>

      <div id="game-arena"></div>
      <div id="mobile-controls"></div>
    </section>

    <section id="pause-screen"></section>
    <section id="gameover-screen"></section>
    <section id="leaderboard-screen"></section>
  </main>
</body>
```

This is a conceptual structure. The implementation may use modal
overlays for instructions, pause, and Game Over, provided all elements
remain in the same HTML document.

Use semantic buttons and labels. Ensure input controls are accessible
and keyboard focus is visible.

------------------------------------------------------------------------

## 10. Offline and Browser Requirements

-   No Node.js.
-   No npm or package manager.
-   No `package.json`.
-   No `node_modules`.
-   No external JavaScript or CSS libraries.
-   No CDN.
-   No external fonts, images, or audio.
-   No API calls.
-   No server-side database.
-   All assets must be local.
-   Must run in Google Chrome.
-   Also aim for compatibility with current Safari and Firefox.
-   `localStorage` is used for best score, settings, and match history.

The game may be opened directly through `index.html`. For consistent
browser behavior during development, it is recommended to use a local
static server, for example:

``` bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. This server is optional, runs
locally, and does not require internet access.

------------------------------------------------------------------------

## 11. Production Phases and Checklist

### Phase 1 --- SPA Foundation

-   [ ] Create the folder structure.
-   [ ] Create one `index.html`.
-   [ ] Create all screen sections in the same document.
-   [ ] Implement central screen state and navigation.
-   [ ] Verify that screen transitions do not reload the page.
-   [ ] Build responsive layout and modal foundation.

### Phase 2 --- Welcome and Setup

-   [ ] Create centered welcome screen.
-   [ ] Add username input.
-   [ ] Keep Play Game disabled for empty/whitespace username.
-   [ ] Validate and store username in runtime state.
-   [ ] Add Instruction button and close X.
-   [ ] Add Easy, Medium, Hard selection.

### Phase 3 --- Countdown and Gameplay

-   [ ] Implement 3-second countdown.
-   [ ] Initialize snake and cherry after countdown.
-   [ ] Implement CSS Grid arena.
-   [ ] Implement W/A/S/D controls.
-   [ ] Implement Escape pause/resume.
-   [ ] Implement mobile D-pad.
-   [ ] Implement movement and direction queue.
-   [ ] Implement collision and boundary behavior.

### Phase 4 --- Visual Assets

-   [ ] Load `grass.png`.
-   [ ] Render CSS rounded green body segments.
-   [ ] Load `snakeRun.png`.
-   [ ] Load `snakeEat.png`.
-   [ ] Load `food.png`.
-   [ ] Implement head rotation.
-   [ ] Implement responsive sizing and asset preloading.

### Phase 5 --- Score, Feedback, and Persistence

-   [ ] Implement SCORE HUD.
-   [ ] Implement BEST SCORE HUD.
-   [ ] Add score outer glow on food collection.
-   [ ] Switch run/eat sprite correctly.
-   [ ] Grow snake by exactly one segment per cherry.
-   [ ] Implement local best score.
-   [ ] Implement local match history.
-   [ ] Implement sound effects.

### Phase 6 --- Pause, Game Over, and Leaderboard

-   [ ] Implement pause popup.
-   [ ] Stop game loop while paused.
-   [ ] Implement Game Over popup.
-   [ ] Display username, elapsed time, score, and best score.
-   [ ] Implement Save Score button.
-   [ ] Prevent duplicate match saves.
-   [ ] Implement leaderboard view.
-   [ ] Sort leaderboard using Snake-specific criteria.
-   [ ] Implement restart and return-home actions.

### Phase 7 --- QA

-   [ ] Test in Google Chrome.
-   [ ] Test W/A/S/D in all directions.
-   [ ] Confirm no direct reverse movement.
-   [ ] Confirm username validation.
-   [ ] Confirm all screen transitions remain SPA.
-   [ ] Confirm countdown lasts 3 seconds.
-   [ ] Confirm pause stops movement and elapsed time.
-   [ ] Confirm resume does not create duplicate loops.
-   [ ] Confirm one cherry adds exactly one segment.
-   [ ] Confirm cherry never spawns inside the snake.
-   [ ] Confirm sprite changes and returns correctly.
-   [ ] Confirm self-collision ends the game.
-   [ ] Confirm wall behavior matches instructions.
-   [ ] Confirm score and high score persist correctly.
-   [ ] Confirm Save Score stores one match only.
-   [ ] Confirm leaderboard sorting.
-   [ ] Confirm mobile controls.
-   [ ] Confirm offline operation with network disabled.

------------------------------------------------------------------------

## 12. Acceptance Criteria

The first production release is accepted when:

1.  The complete game runs from one `index.html` SPA.
2.  No gameplay action refreshes or navigates to another HTML page.
3.  Welcome screen is centered on initial load.
4.  Play Game is disabled until a valid username is entered.
5.  Difficulty selection offers Easy, Medium, and Hard.
6.  A 3-second countdown appears before gameplay.
7.  Instruction opens and closes using an X button.
8.  W/A/S/D controls the snake.
9.  Escape pauses and resumes gameplay.
10. The game has Ready, Playing, Paused, and Game Over states.
11. Grass background uses `grass.png`.
12. Snake body is CSS rounded green squares.
13. Snake head uses `snakeRun.png` normally and `snakeEat.png` briefly
    after eating.
14. Cherry uses `food.png`.
15. Each cherry increases score and snake length by exactly one segment.
16. SCORE panel glows when a cherry is collected.
17. Best score is stored in localStorage.
18. Game Over displays username, elapsed time, score, and
    save/leaderboard actions.
19. Save Score stores match history in localStorage.
20. Leaderboard is sorted by score, snake length, and elapsed time.
21. The game works in Google Chrome without internet.
22. No Node.js, npm, CDN, framework, backend, or external dependency is
    required.

------------------------------------------------------------------------

## 13. Scope Notes

The supplied example specification describes a different bomb-and-dog
game. The following mechanics are intentionally excluded from Garden
Snake: - Computer-controlled dogs. - Bomb placement and timed
explosions. - Brick and stone walls. - TNT, ice, and broken-heart
items. - Walls destroyed counters.

These are replaced with Snake-specific mechanics: - Cherry collection. -
Snake growth. - Self-collision and boundary collision. - Score and best
score. - Match history and local leaderboard.

Do not add unrelated mechanics to the first release. Prioritize stable
movement, collision, growth, SPA navigation, offline behavior, and
accurate score persistence.
