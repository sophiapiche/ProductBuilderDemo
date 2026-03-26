# Meeting Bingo — Implementation Plan

**Version**: 1.0
**Date**: March 26, 2026
**Status**: Ready for Development
**Linear Project**: [Meeting Bingo](https://linear.app/sofapic/project/meeting-bingo-b5165c0cb9f2)
**Target Build Time**: 90 minutes (MVP)

---

## Overview

This implementation plan breaks down the Meeting Bingo MVP into 4 sequential phases with 21 discrete issues. Each issue includes dependencies, priority, and acceptance criteria. The phases are designed to deliver a working game as early as possible, then layer on speech recognition and polish.

---

## Phase 1: Foundation (20 minutes)

Set up the project toolchain, type system, and data layer. Everything else depends on this.

| Issue | Title | Priority | Blocked By |
|-------|-------|----------|------------|
| SOF-5 | Project scaffolding: Vite + React + TypeScript + Tailwind | Urgent | — |
| SOF-6 | Define TypeScript types and interfaces | Urgent | SOF-5 |
| SOF-7 | Create buzzword category data | Urgent | SOF-6 |

### SOF-5: Project scaffolding: Vite + React + TypeScript + Tailwind

Initialize the project with the full toolchain.

**Tasks**:
- Run `npm create vite@latest` with `react-ts` template
- Install dependencies: `react`, `react-dom`, `canvas-confetti`
- Install dev deps: `tailwindcss`, `postcss`, `autoprefixer`, `typescript`
- Configure `tailwind.config.js` with custom animations (pulse-fast, bounce-in, confetti)
- Configure `postcss.config.js`
- Set up `vite.config.ts` (port 3000, sourcemaps)
- Add Tailwind directives to `src/index.css`
- Create project folder structure: `components/`, `hooks/`, `lib/`, `data/`, `types/`, `context/`, `components/ui/`

**Acceptance Criteria**:
- [ ] `npm run dev` starts dev server successfully
- [ ] Tailwind utility classes render correctly
- [ ] TypeScript compiles without errors

---

### SOF-6: Define TypeScript types and interfaces

Create all shared TypeScript type definitions in `src/types/index.ts`.

**Types to Define**:
- `CategoryId`: `'agile' | 'corporate' | 'tech'`
- `Category`: id, name, description, icon, words[]
- `BingoSquare`: id, word, isFilled, isAutoFilled, isFreeSpace, filledAt, row, col
- `BingoCard`: squares[][], words[]
- `GameStatus`: `'idle' | 'setup' | 'playing' | 'won'`
- `WinningLine`: type, index, squares[]
- `GameState`: status, category, card, isListening, startedAt, completedAt, winningLine, winningWord, filledCount
- `SpeechRecognitionState`: isSupported, isListening, transcript, interimTranscript, error
- `Toast`: id, message, type, duration

**Acceptance Criteria**:
- [ ] All types compile without errors
- [ ] Types match the architecture document specifications

---

### SOF-7: Create buzzword category data

Populate `src/data/categories.ts` with 3 pre-built buzzword packs.

**Categories**:
1. **Agile & Scrum** (45+ words): sprint, backlog, standup, retrospective, velocity, blocker, story points, epic, user story, scrum master, product owner, kanban, burndown, refinement, iteration, etc.
2. **Corporate Speak** (45+ words): synergy, leverage, circle back, take offline, bandwidth, low-hanging fruit, move the needle, deep dive, touch base, action item, deliverable, stakeholder, etc.
3. **Tech & Engineering** (46+ words): API, cloud, microservices, serverless, containerized, kubernetes, docker, CI/CD, pipeline, deployment, scalability, latency, throughput, database, etc.

**Acceptance Criteria**:
- [ ] Each category has 40+ unique buzzwords
- [ ] Exports `CATEGORIES` array typed as `Category[]`

---

## Phase 2: Core Game (30 minutes)

Build the playable game — card generation, UI components, manual interaction, and win detection. At the end of this phase, the game is fully playable in manual mode.

| Issue | Title | Priority | Blocked By |
|-------|-------|----------|------------|
| SOF-15 | Build shared UI components (Button, Card, Toast) | Medium | SOF-5 |
| SOF-10 | Implement card generation logic | Urgent | SOF-6, SOF-7 |
| SOF-12 | Implement BINGO detection logic | Urgent | SOF-6 |
| SOF-11 | Build BingoCard and BingoSquare components | Urgent | SOF-6, SOF-15 |
| SOF-8 | Build Landing Page component | High | SOF-5, SOF-15 |
| SOF-9 | Build Category Selection component | High | SOF-7, SOF-15 |
| SOF-13 | Build GameBoard container and game controls | High | SOF-11, SOF-12 |
| SOF-14 | Wire up App routing and game state management | High | SOF-8, SOF-9, SOF-13 |

### SOF-15: Build shared UI components (Button, Card, Toast)

Create reusable UI primitives in `src/components/ui/`.

**Components**:
- **Button.tsx**: variant (primary/secondary/ghost), size (sm/md/lg), disabled state, loading state
- **Card.tsx**: container with border, shadow, padding, hover effect
- **Toast.tsx**: notification component with types (success/info/warning), auto-dismiss, position (bottom-right)
- **`src/lib/utils.ts`**: `cn()` helper for conditional class merging

**Acceptance Criteria**:
- [ ] Components are reusable across all screens
- [ ] Consistent styling with the color system defined in the PRD
- [ ] Accessible (proper ARIA attributes, keyboard navigation)

---

### SOF-10: Implement card generation logic

Implement `src/lib/cardGenerator.ts` with Fisher-Yates shuffle and 5x5 grid generation.

**Functions**:
- `shuffle<T>(array: T[]): T[]` — Fisher-Yates shuffle
- `generateCard(categoryId: CategoryId): BingoCard` — main generator
  - Shuffle category words, pick 24
  - Build 5x5 grid of `BingoSquare` objects
  - Center square (2,2) is FREE space, pre-filled
  - Each square has unique `id` in "row-col" format
- `getCardWords(card: BingoCard): string[]` — returns flat word list for detection

**Acceptance Criteria**:
- [ ] Card has exactly 24 unique words + 1 free space
- [ ] Free space always at position [2][2]
- [ ] No duplicate words on same card
- [ ] Cards are randomized (different each generation)
- [ ] Generation completes in < 2 seconds

---

### SOF-12: Implement BINGO detection logic

Implement `src/lib/bingoChecker.ts` with win condition checking.

**Functions**:
- `checkForBingo(card): WinningLine | null` — checks all 12 possible lines (5 rows, 5 columns, 2 diagonals)
- `countFilled(card): number` — count total filled squares
- `getClosestToWin(card): { needed: number; line: string } | null` — finds line closest to completion

**Acceptance Criteria**:
- [ ] Detects all 12 possible winning lines
- [ ] Detection happens immediately when qualifying square is filled
- [ ] Returns correct square IDs in winning line
- [ ] Free space counts toward all lines
- [ ] `getClosestToWin` correctly reports "1 away" state

---

### SOF-11: Build BingoCard and BingoSquare components

Build the 5x5 bingo card grid UI at `src/components/BingoCard.tsx` and `src/components/BingoSquare.tsx`.

**BingoSquare States**:
- Default: white background, gray border
- Filled: blue background, white text, strikethrough
- Auto-filled: blue + pulse animation
- Free space: amber background, non-interactive
- Winning: green background, ring effect

**Acceptance Criteria**:
- [ ] Grid renders correctly on all screen sizes
- [ ] Manual tap toggles square state
- [ ] Free space is non-interactive and pre-filled
- [ ] Visual distinction between all states
- [ ] Hover and active scale effects

---

### SOF-8: Build Landing Page component

Build the welcome screen at `src/components/LandingPage.tsx`.

**Requirements**:
- App title "Meeting Bingo" with tagline "Turn any meeting into a game"
- Prominent "New Game" CTA button
- Privacy message: "Audio processed locally. Never recorded."
- "How It Works" section with 4 steps

**Acceptance Criteria**:
- [ ] Page loads in < 2 seconds
- [ ] "New Game" button calls `onStart` callback
- [ ] Responsive on mobile and desktop

---

### SOF-9: Build Category Selection component

Build the category picker at `src/components/CategorySelect.tsx`.

**Requirements**:
- Display 3 category cards with icon, name, description, sample words
- "Select" button triggers `onSelect(categoryId)`
- "Back to Home" navigation

**Acceptance Criteria**:
- [ ] All 3 categories displayed with correct data
- [ ] Selecting a category transitions to game
- [ ] Responsive grid (3 columns desktop, stacked mobile)

---

### SOF-13: Build GameBoard container and game controls

Build `src/components/GameBoard.tsx` and `src/components/GameControls.tsx`.

**Requirements**:
- Game header: logo, listening status, progress counter ("X/24 filled")
- Contains BingoCard, TranscriptPanel, GameControls
- Square click → toggle fill → check BINGO
- "New Card" button, "Start/Stop Listening" toggle

**Acceptance Criteria**:
- [ ] Progress counter updates on each fill
- [ ] Square click toggles fill and triggers BINGO check
- [ ] New Card resets game while keeping category

---

### SOF-14: Wire up App routing and game state management

Implement `src/App.tsx` with screen-based routing and centralized game state.

**Screen Flow**: `landing` → `category` → `game` → `win`

**Acceptance Criteria**:
- [ ] All screen transitions work correctly
- [ ] Game state persists during gameplay
- [ ] "Play Again" returns to category selection
- [ ] "Back to Home" fully resets state
- [ ] No state leaks between games

---

## Phase 3: Speech Integration (25 minutes)

Add live audio transcription and automatic buzzword detection. This is the core differentiator — squares fill automatically when words are spoken.

| Issue | Title | Priority | Blocked By |
|-------|-------|----------|------------|
| SOF-16 | Implement Web Speech API hook | Urgent | SOF-6 |
| SOF-17 | Implement buzzword detection logic | Urgent | SOF-6 |
| SOF-18 | Wire speech recognition to game auto-fill | Urgent | SOF-13, SOF-16, SOF-17 |
| SOF-19 | Build Transcript Panel component | High | SOF-16 |
| SOF-20 | Handle microphone permission flow | High | SOF-16 |

### SOF-16: Implement Web Speech API hook

Create `src/hooks/useSpeechRecognition.ts` wrapping the browser Web Speech API.

**Requirements**:
- Feature detection for `SpeechRecognition` / `webkitSpeechRecognition`
- Configure: `continuous: true`, `interimResults: true`, `lang: 'en-US'`
- Handle `onresult`, `onerror`, `onend` (auto-restart)
- Expose: `startListening`, `stopListening`, `resetTranscript`

**Acceptance Criteria**:
- [ ] Transcription begins within 1 second of enabling
- [ ] Continuous listening (doesn't stop after silence)
- [ ] Auto-restarts on unexpected end
- [ ] Graceful fallback when API not available
- [ ] Cleanup on unmount

---

### SOF-17: Implement buzzword detection logic

Create `src/lib/wordDetector.ts` for matching transcript text against card words.

**Functions**:
- `detectWords(transcript, cardWords, alreadyFilled)` — case-insensitive, word boundary matching for single words, substring matching for multi-word phrases
- `WORD_ALIASES` map — common variations (e.g., "ci/cd" → ["ci cd", "cicd"])
- `detectWordsWithAliases(transcript, cardWords, alreadyFilled)` — enhanced detection

**Acceptance Criteria**:
- [ ] Detects exact word matches case-insensitively
- [ ] Handles multi-word phrases correctly
- [ ] Same word detected only once
- [ ] Aliases expand detection accuracy
- [ ] Detection completes within 500ms

---

### SOF-18: Wire speech recognition to game auto-fill

Connect the speech hook and word detector to the game board.

**Requirements**:
- On each final transcript, run `detectWordsWithAliases` against card words
- Auto-fill matching squares with `isAutoFilled: true`
- Run `checkForBingo` after each fill
- Show toast notification per detected word

**Acceptance Criteria**:
- [ ] Squares auto-fill within 500ms of detection
- [ ] Auto-filled squares visually distinguished (pulse)
- [ ] BINGO check triggers after every auto-fill
- [ ] Multiple words in same sentence all detected

---

### SOF-19: Build Transcript Panel component

Build `src/components/TranscriptPanel.tsx` showing live speech-to-text.

**Requirements**:
- Red pulsing dot when listening, gray when paused
- Last 100 chars of transcript, interim in gray italic
- Detected words as green pill badges (last 5)

**Acceptance Criteria**:
- [ ] Visual feedback that transcription is active
- [ ] Transcript updates in real-time
- [ ] Panel doesn't overflow or cause layout shifts

---

### SOF-20: Handle microphone permission flow

Implement user-friendly microphone permission handling.

**Requirements**:
- Clear prompt explaining why mic is needed + privacy message
- Handle granted → start listening, denied → manual fallback
- Handle unsupported browsers → hide listening controls

**Acceptance Criteria**:
- [ ] Denied permission doesn't break the game
- [ ] Unsupported browser shows appropriate messaging
- [ ] No console errors on permission denial

---

## Phase 4: Polish & Deploy (15 minutes)

Add celebration, sharing, persistence, responsive polish, and deploy.

| Issue | Title | Priority | Blocked By |
|-------|-------|----------|------------|
| SOF-21 | Build Win Screen with confetti celebration | High | SOF-11, SOF-14 |
| SOF-22 | Implement share functionality | Medium | SOF-21 |
| SOF-23 | Implement localStorage game persistence | Medium | SOF-14 |
| SOF-24 | Mobile responsive layout and final polish | Medium | SOF-14, SOF-18 |
| SOF-25 | Deploy to Vercel | Medium | SOF-24 |

### SOF-21: Build Win Screen with confetti celebration

Build `src/components/WinScreen.tsx` with celebration and game summary.

**Requirements**:
- `canvas-confetti` animation on mount
- "BINGO!" text with bounce-in animation
- Winning card with highlighted winning line (green)
- Game stats: time elapsed, winning word, squares filled, category
- No sound by default (user is in a meeting)

**Acceptance Criteria**:
- [ ] Confetti plays without lag or freeze
- [ ] Stats are accurate
- [ ] Animation is satisfying but professional

---

### SOF-22: Implement share functionality

Create `src/lib/shareUtils.ts` and wire share button on Win Screen.

**Share Format**:
```
BINGO! Meeting Bingo
Category: [name]
Time: [X] minutes
Winning word: "[word]"
Squares filled: X/24
Play at: [app URL]
```

**Acceptance Criteria**:
- [ ] Desktop: clipboard copy + "Copied!" toast
- [ ] Mobile: native share sheet via Web Share API
- [ ] Works in Slack/Teams/Discord paste

---

### SOF-23: Implement localStorage game persistence

Create `src/hooks/useLocalStorage.ts` for game state persistence.

**Acceptance Criteria**:
- [ ] Page refresh restores in-progress game
- [ ] Completing a game clears saved state
- [ ] Corrupted localStorage doesn't crash the app

---

### SOF-24: Mobile responsive layout and final polish

Ensure all screens work on mobile and apply visual polish.

**Acceptance Criteria**:
- [ ] Touch targets meet 44px minimum
- [ ] No horizontal scroll on any screen
- [ ] Landscape orientation works
- [ ] Consistent color system applied
- [ ] Favicon added

---

### SOF-25: Deploy to Vercel

Deploy the MVP to Vercel free tier.

**Acceptance Criteria**:
- [ ] App accessible at Vercel URL with HTTPS
- [ ] Speech recognition works on deployed site
- [ ] Build + deploy completes without errors
- [ ] All features functional in production

---

## Dependency Graph

```
SOF-5 (Scaffolding)
├── SOF-6 (Types)
│   ├── SOF-7 (Category Data)
│   │   ├── SOF-10 (Card Generation)
│   │   └── SOF-9 (Category Selection UI)
│   ├── SOF-10 (Card Generation)
│   ├── SOF-12 (BINGO Detection)
│   ├── SOF-11 (BingoCard/Square UI) ← also needs SOF-15
│   ├── SOF-16 (Speech API Hook)
│   └── SOF-17 (Word Detection)
├── SOF-15 (Shared UI)
│   ├── SOF-11 (BingoCard/Square UI)
│   ├── SOF-8 (Landing Page)
│   └── SOF-9 (Category Selection UI)
│
├── SOF-13 (GameBoard) ← SOF-11 + SOF-12
│   ├── SOF-14 (App Routing) ← SOF-8 + SOF-9 + SOF-13
│   │   ├── SOF-21 (Win Screen) ← also needs SOF-11
│   │   │   └── SOF-22 (Share)
│   │   ├── SOF-23 (localStorage)
│   │   └── SOF-24 (Responsive Polish) ← also needs SOF-18
│   │       └── SOF-25 (Deploy)
│   └── SOF-18 (Auto-fill Wiring) ← SOF-13 + SOF-16 + SOF-17
│
├── SOF-16 (Speech Hook)
│   ├── SOF-18 (Auto-fill Wiring)
│   ├── SOF-19 (Transcript Panel)
│   └── SOF-20 (Mic Permissions)
│
└── SOF-17 (Word Detection)
    └── SOF-18 (Auto-fill Wiring)
```

---

## Technology Stack

| Layer | Technology | Cost |
|-------|------------|------|
| Framework | React 18 + TypeScript | Free |
| Build Tool | Vite | Free |
| Styling | Tailwind CSS | Free |
| Speech | Web Speech API (browser-native) | Free |
| Animation | CSS + canvas-confetti | Free |
| State | React useState + localStorage | Free |
| Deployment | Vercel (free tier) | Free |
| **Total** | | **$0/month** |

---

## Risk Mitigations

| Risk | Mitigation |
|------|------------|
| Web Speech API unavailable | Feature detection; graceful fallback to manual-only mode |
| Poor transcription accuracy | Manual tap always available; word aliases for common variations |
| Workshop time overrun | Phases prioritized; Phase 4 features are droppable |
| Cross-browser issues | Target Chrome primarily; progressive enhancement |
| Audio not captured from meeting | User can hold phone near speaker; manual fallback |

---

*Document prepared for Meeting Bingo MVP development*
*Linear Project: [Meeting Bingo](https://linear.app/sofapic/project/meeting-bingo-b5165c0cb9f2)*
