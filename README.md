# GitVisual — Learn Git by Visualizing It

**GitVisual** is an interactive web application that helps developers understand Git concepts through live visual demonstrations instead of memorizing commands. Watch an animated **Stickman `HEAD` actor** leap across commits, sprint between branches, pull timelines together during merges, and rewind history during resets.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4
- **Graph Visualization:** `@xyflow/react` + `@dagrejs/dagre`
- **State Management:** Zustand (with Undo / Redo history)
- **Animations & 3D UI:** Framer Motion (`Tilt3DCard`, spring physics) + 60fps SVG Forward-Kinematics Stickman (`StickmanActor`)
- **Icons:** Lucide React

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 3. Production Build
```bash
npm run build
npm run start
```

---

## Viewer & User Guide

GitVisual is organized into three main views:

### 1. Home (`/`) — Interactive Showcase
- **Stickman Motion Stage:** Click the **Commit Leap**, **Branch Sprint**, **Merge Pull**, or **Reset Rewind** pills—or click directly on the Stickman—to preview how the `HEAD` actor animates for each Git operation.
- Move your cursor over the 3D cards to explore the interactive tilt and spotlight depth.
- Click **Launch Simulator** to open the sandbox or **Learning Mode** for guided missions.

### 2. Simulator (`/simulator`) — Full Interactive Playground
The simulator workspace has four synchronized panels:

1. **Interactive Commit Graph (Top Left)**
   - **Nodes:** Each card represents a commit (`id`, message, and branch badges like `main` or `feature`).
   - **Stickman `HEAD` Actor:** The Stickman stands above the commit currently pointed to by `HEAD` (or `HEAD (detached)` if you check out a commit directly).
   - **Click-to-Checkout:** Click any commit node in the graph to immediately run `git checkout <commitId>` and watch the Stickman jump to that commit.
   - **Unreachable Commits:** After a `git reset`, orphaned commits are kept visible with a dashed, dimmed style so you can see how Git leaves unreachable commits behind.

2. **Simulated Git Terminal (Bottom Left)**
   - Type Git commands directly and press **Enter** (use `↑` / `↓` arrow keys for command history).
   - Type `help` at any time to list all supported commands.

3. **Step-by-Step Explanation & Three-Tree Inspector (Top Right)**
   - **Explanation Card:** Explains in plain English what happened to `HEAD`, branch pointers, and commits after every command.
   - **Three-Tree State Inspector:** Shows files across **Working Dir**, **Staging Area**, and **Repository** so you can visually compare `git reset --soft`, `--mixed`, and `--hard`.

4. **Quick Controls (Bottom Right)**
   - One-click buttons for **Commit**, **Checkout -b**, **Switch Branch**, **Merge**, **+ Modify File**, **git add .**, **reset (`--soft` / `--mixed` / `--hard`)**, and **revert HEAD**.
   - Use **Undo**, **Redo**, and **Reset Playground** (trash icon) in the top-right corner of Quick Controls to step backward/forward or start fresh.

### 3. Learning Mode (`/learn`) — Guided Git Missions
Choose from 5 hands-on missions on the left panel and click each step to watch the Commit Graph and Stickman respond:
- **01 · How Commits Move HEAD**
- **02 · Branching & Switching**
- **03 · 3-Way Merge Commit**
- **04 · Soft, Mixed & Hard Reset**
- **05 · Safe Undo with Revert**

---

## Supported Terminal Commands

| Command | What It Does |
| :--- | :--- |
| `help` | Lists all supported commands in the terminal |
| `touch <file>` | Creates or modifies a file in the Working Directory |
| `git add .` | Stages Working Directory changes into the Staging Area |
| `git commit -m "msg"` | Creates a new commit and advances the active branch/`HEAD` |
| `git branch` | Lists all local branches (`*` marks active) |
| `git branch <name>` | Creates a new branch at the current `HEAD` commit |
| `git checkout <target>` | Switches to a branch or commit ID (detached `HEAD`) |
| `git checkout -b <name>` | Creates and switches to a new branch |
| `git switch [-c] <name>` | Modern syntax to switch or create+switch branches |
| `git merge <branch>` | Performs a fast-forward or 3-way merge into `HEAD` |
| `git reset --soft <ref>` | Moves branch pointer only (keeps Staging & Working Dir) |
| `git reset --mixed <ref>` | Moves pointer & resets Staging Area (keeps Working Dir) |
| `git reset --hard <ref>` | Moves pointer & resets both Staging Area and Working Dir |
| `git revert <ref>` | Creates a new inverse commit without rewriting history |
| `git status` | Shows current branch/detached state and tree file counts |
| `git log` | Prints commit history walking backward from `HEAD` |

> **Tip:** Relative references like `HEAD~1`, `HEAD~2`, and `HEAD^` are supported in `reset`, `revert`, and `checkout`.

---

## Project Structure

```text
GitVisual/
├── app/
│   ├── page.tsx               # Editorial landing page with 3D Stickman hero
│   ├── simulator/page.tsx     # Full interactive Git simulator
│   ├── learn/page.tsx         # Guided 5-mission Learning Mode
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── StickmanActor.tsx      # 60fps SVG forward-kinematics Stickman
│   ├── Tilt3DCard.tsx         # Mouse-tracking 3D perspective card
│   ├── CommitGraph.tsx        # React Flow DAG canvas
│   ├── CommitNode.tsx         # Custom 3D commit node + Stickman HEAD badge
│   ├── GitTerminal.tsx        # Simulated interactive shell
│   ├── CommandPanel.tsx       # Quick actions + Undo / Redo / Reset
│   ├── ExplanationPanel.tsx   # Live explanation + 3-Tree Inspector
│   └── Navbar.tsx
├── engine/
│   ├── helpers.ts             # Ref resolution (HEAD~N), reachability, initial state
│   ├── commit.ts              # touch, stage, commit
│   ├── branch.ts              # branch, checkout, switch
│   ├── merge.ts               # Fast-forward & 3-way merge
│   ├── reset.ts               # --soft, --mixed, --hard
│   ├── revert.ts              # Safe inverse commit
│   ├── parser.ts              # Terminal command tokenizer & dispatcher
│   └── layout.ts              # Dagre DAG layout -> React Flow nodes & edges
├── store/
│   └── gitStore.ts            # Zustand store with undo/redo & scenario loader
├── types/
│   └── git.ts                 # Core TypeScript interfaces
└── README.md
```
