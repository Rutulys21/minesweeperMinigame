# Minesweeper

A browser-based Minesweeper game with solo play and real-time matches for two players.

## Features

- **Solo play.** Choose from three difficulty levels. The board generates after the first click so the starting area stays clear.
- **Live statistics.** Track time, clicks, and 3BV-based progress and efficiency as you play.
- **Multiplayer.** Create a room, share its code with a friend, and see their progress while you play.
- **Leaderboards.** Sign in to save solo results and compare completion times by difficulty.

## Tech stack

The frontend uses React and Vite. The Spring Boot API stores accounts and results in PostgreSQL, and STOMP over WebSocket carries multiplayer updates.

## Run locally

You need Java 21, Node.js 22.12 or later, and PostgreSQL.

Create a PostgreSQL database named `minesweeper`. Set `DB_USERNAME` and `DB_PASSWORD` in the backend terminal for your local database account. Set `JWT_SECRET` to a Base64-encoded random key of at least 32 bytes before encoding.

Start the backend from the project root.

```powershell
cd MinesweeperBackend
.\mvnw.cmd spring-boot:run
```

In a second terminal, start the React frontend from the project root.

```powershell
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API and multiplayer WebSocket server run on port `8080`.
