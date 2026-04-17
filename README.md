# Personal Task Manager

A simple task manager built with Node.js, Express, and vanilla JavaScript.

## Run locally

1. Install dependencies

```bash
npm install
```

2. Start the server

```bash
npm start
```

3. Open `http://localhost:3000`

## Data

Tasks are stored in `data/tasks.json` as a flat JSON array.

## API

All endpoints return JSON in the shape `{ data, error }`.

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
