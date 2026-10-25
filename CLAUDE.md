# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project context

Starter project for a Claude Code course: a React expense tracker that **intentionally** ships with a bug, poor UI, and messy code, all meant to be fixed step by step. Don't treat the current structure as a convention to preserve.

## Commands

- `npm install`: install dependencies
- `npm run dev`: Vite dev server at http://localhost:5173
- `npm run build`: production build to `dist/`
- `npm run lint`: ESLint (flat config in `eslint.config.js`)
- `npm run preview`: serve the production build

There is no test framework set up yet.

**Node version:** Vite 7 needs Node 20.19+ or 22.12+. On this machine the nvm default is Node 18, which fails with `crypto.hash is not a function`. Run `nvm use 24` first, or prefix commands with `PATH="$HOME/.nvm/versions/node/v24.22.0/bin:$PATH"`.

## Architecture

- Plain JavaScript (JSX, no TypeScript), React 19, Vite with `@vitejs/plugin-react`. No router, no state library, no backend, no persistence: data resets on reload.
- `src/main.jsx` mounts `<App />` in `StrictMode`.
- `src/App.jsx` holds the whole app in a single component:
  - The transaction list lives in `useState`, seeded with hard-coded sample data.
  - Form fields and filters each have their own `useState`.
  - Totals (income, expenses, balance) and the filtered list are computed inline on every render.
  - The category list is defined inline and shared by the form and the filter dropdowns.
- Styles: `src/index.css` (global) and `src/App.css` (component), plain CSS with class names.

## Known issues (intentional, part of the course)

- `amount` is stored as a **string**, both in the seed data and from the form input. So the `reduce` totals do string concatenation instead of addition, and the summary cards show wrong numbers.
- The seed entry "Freelance Work" has `type: "expense"` but `category: "salary"`, which looks like it should be income.
- There's no delete or edit for transactions.

## Lint notes

`no-unused-vars` ignores names matching `^[A-Z_]`. The react-hooks and react-refresh (Vite) rule sets are enabled.
