# The Journey of a URL

## What this project is
An interactive 3D web app that explains what happens when you type a URL in a browser.
Full spec: docs/SPEC.md (read the relevant part before each task).

## Tech stack (do not add other frameworks)
Vite, React 18, TypeScript (strict), Tailwind CSS, Three.js with
@react-three/fiber, @react-three/drei, @react-three/postprocessing,
GSAP, Framer Motion, Zustand, Vitest, Playwright, ESLint, Prettier.

## Commands
- npm install
- npm run dev
- npm run build
- npm run test
- npm run lint

## Folder layout
- src/simulation : pure TypeScript networking logic and its tests
- src/scene      : 3D world, devices, packets, cameras
- src/ui         : panels, timeline, inspectors
- src/content    : explanation text for each step
- src/store      : Zustand state

## Rules
1. src/simulation is the single source of truth. 3D and UI only read from it.
2. Never put networking or protocol logic inside React components.
3. In 3D code use useFrame and refs. Never update React state every frame.
4. Objects appear in the scene only when the current step needs them.
5. Build all 3D models procedurally. No external assets are required.
6. Work in phases. Do only the phase I ask for.
7. Before saying a task is done, run npm run lint, npm run test and npm run build, and fix every error.
8. Never claim something works unless you actually ran it.
9. At the end of each task, give me a short summary and a suggested git commit message.