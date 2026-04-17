# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack

- Backend: Node.js 22, Express.js
- Frontend: Plain HTML, CSS, vanilla JavaScript (no frameworks)
- Data persistence: JSON file at `./data/tasks.json`
- Port: 3000

## Commands

```bash
npm install       # install dependencies
node server.js    # start the server
```

## Architecture

- `server.js` — Express server with all API routes
- `public/` — Static files served by Express (`index.html`, `style.css`, `app.js`)
- `data/tasks.json` — flat JSON array; the only persistence layer

## Data Model

```js
{ id: uuid, text: string, completed: boolean, createdAt: ISO string }
```

## Conventions

- Use ES modules (`import`/`export`), not `require()`
- All API routes return `{ data, error }` JSON shape
- Never expose stack traces to the client
- CSS: mobile-first, no frameworks
