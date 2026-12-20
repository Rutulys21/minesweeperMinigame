import { useEffect } from "react";
import { useRoomSocket } from "../context/RoomContext";
import { useMinesweeper } from "../hooks/useMinesweeper";
import { useTimer } from "../hooks/useTimer";
import Board from "./Board";

export default function MultiPlayerGame({ username, difficulty }) {
  const {
    board,
    gameStatus,
    flagsUsed,
    minesTotal,
    startTime,
    achieved3BV,
    total3BV,
    handleCellClick,
    handleCellRightClick,
  } = useMinesweeper(difficulty);

  const { room, connected, sendProgress } = useRoomSocket();
  const elapsedSeconds = useTimer(startTime, gameStatus);

  useEffect(() => {
    if (!connected || gameStatus === "ready") return;

    const revealedPercent =
      total3BV > 0 ? Math.round((achieved3BV / total3BV) * 100) : 0;

    sendProgress({
      revealedPercent,
      flagsUsed,
      elapsedSeconds: Math.floor(elapsedSeconds),
      gameStatus,
    });
  }, [
    connected,
    gameStatus,
    achieved3BV,
    total3BV,
    flagsUsed,
    elapsedSeconds,
    sendProgress,
  ]);

  return (
    <div className="multiplayer-game">
      <div className="flex gap-8">
        <div className="flex flex-col items-center gap-2">
          <h3>Tu ({username})</h3>
          <div className="flex gap-4 font-mono">
            <span>💣 {minesTotal - flagsUsed}</span>
            <span>⏱️ {Math.floor(elapsedSeconds)}s</span>
          </div>

          <GameOverBanner
            gameStatus={gameStatus}
            room={room}
            username={username}
          />
          <Board
            board={board}
            onCellClick={handleCellClick}
            onCellRightClick={handleCellRightClick}
          />
        </div>

        <OpponentPanel room={room} username={username} connected={connected} />
      </div>
    </div>
  );
}

function GameOverBanner({ gameStatus, room, username }) {
  if (room?.status === "ABANDONED" && gameStatus === "playing") {
    return (
      <div className="p-3 rounded bg-yellow-700 text-white text-center font-semibold">
        ⚠️ Priešininkas atsijungė
      </div>
    );
  }

  if (gameStatus !== "won" && gameStatus !== "lost") return null;

  const roomFinished = room?.status === "FINISHED";
  const iWon = room?.winner === username;
  const opponentWon = room?.winner && !iWon;

  let message;
  if (gameStatus === "lost") {
    message = "💥 Susprogdinai miną — pralaimėjai";
  } else if (iWon) {
    message = "🏆 Sveikiname — laimėjai!";
  } else if (opponentWon) {
    message = `Baigei lentą, bet ${room.winner} baigė pirmas — pralaimėjai`;
  } else {
    message = "✅ Baigei lentą! Laukiama priešininko...";
  }

  return (
    <div className="p-3 rounded bg-gray-800 text-white text-center font-semibold">
      {message}
      {roomFinished && (
        <div className="text-sm font-normal mt-1">Žaidimas baigtas</div>
      )}
    </div>
  );
}

function OpponentPanel({ room, username, connected }) {
  if (!connected) return <p>Jungiamasi...</p>;
  if (!room) return <p>Laukiama duomenų...</p>;

  const isPlayer1 = room.player1Username === username;
  const opponentUsername = isPlayer1
    ? room.player2Username
    : room.player1Username;
  const opponentProgress = isPlayer1
    ? room.player2Progress
    : room.player1Progress;

  if (!opponentUsername || !opponentProgress) {
    return <p>Laukiama priešininko duomenų...</p>;
  }

  return (
    <div className="flex flex-col items-center gap-2 w-48 border rounded p-3">
      <h3>{opponentUsername}</h3>
      <div className="w-full bg-gray-200 rounded h-3">
        <div
          className="bg-green-500 h-3 rounded"
          style={{ width: `${opponentProgress.revealedPercent}%` }}
        />
      </div>
      <span className="text-sm">
        {opponentProgress.revealedPercent}% atidengta
      </span>
      <span className="text-sm">🚩 {opponentProgress.flagsUsed}</span>
      <span className="text-sm">⏱️ {opponentProgress.elapsedSeconds}s</span>
      <span className="text-sm font-bold">
        {opponentProgress.gameStatus === "won" && "🏆 Laimėjo!"}
        {opponentProgress.gameStatus === "lost" && "💥 Pralaimėjo"}
        {opponentProgress.gameStatus === "playing" && "Žaidžia..."}
      </span>
    </div>
  );
}
