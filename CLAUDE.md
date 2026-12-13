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

### Components and data flow

`App` is the single source of truth. It owns the `transactions` array, seeded with hard-coded sample data in `useState`. Children get data through props and send changes back up through callbacks; there is no context or shared store.

```
App  (transactions state, categories constant, handleAdd, handleDelete)
├── Summary          props: transactions
├── SpendingChart    props: transactions
├── TransactionForm  props: categories, onAdd
└── TransactionList  props: transactions, categories, onDelete
```

- `Summary.jsx` derives the income, expense, and balance totals from `transactions` on each render and shows them as three cards. Nothing derived is stored in state.
- `SpendingChart.jsx` sums expenses per category on each render and draws a sorted horizontal Recharts `BarChart` (Recharts 3, using the `responsive` prop rather than `ResponsiveContainer`).
- `TransactionForm.jsx` owns its field state (description, amount, type, category). On submit it checks that the fields aren't empty, builds the full transaction object (including `id` and `date`), calls `onAdd`, and resets itself.
- `TransactionList.jsx` owns its filter state (type and category, each defaulting to `"all"`) and renders the filtered table. Filter state is local, so the summary totals always reflect all transactions, not just the filtered rows. Each row has a Delete button that asks for confirmation with `window.confirm` and then calls `onDelete(id)`. The confirmation lives in the list; `App.handleDelete` only updates state.
- `categories` is a module-level constant in `App.jsx`, passed to both the form and the list dropdowns. Add new categories there.
- `handleAdd` and `handleDelete` in `App` use functional updates (`setTransactions(prev => ...)`). New state-changing operations, such as edit, should follow the same pattern: a handler in `App` passed down as a callback prop.

### Transaction shape

```js
{ id: number, description: string, amount: number, type: "income" | "expense", category: string, date: "YYYY-MM-DD" }
```

`amount` must be a **number**. Totals use `reduce` with `+`, so string amounts get concatenated instead of added. Form input is converted with `Number(amount)`. `id` comes from `Date.now()`.

### Conventions

- One component per file in `src/` (flat, no subfolders), with a default export and a `.jsx` extension. Imports include the extension (`'./Summary.jsx'`).
- Styles: `src/index.css` (global) and `src/App.css` (all component styles, plain CSS class names such as `.summary-card`, `.income-amount`, `.expense-amount`). Child components don't import their own CSS.

## Known issues (intentional, part of the course)

- The seed entry "Freelance Work" has `type: "expense"` but `category: "salary"`, which looks like it should be income.
- There's no way to edit a transaction.

## Lint notes

`no-unused-vars` ignores names matching `^[A-Z_]`. The react-hooks and react-refresh (Vite) rule sets are enabled.
