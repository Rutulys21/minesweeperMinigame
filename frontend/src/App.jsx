import { useMinesweeper } from "./hooks/useMinesweeper";
import { useTimer } from "./hooks/useTimer";
import Board from "./components/Board";
import Leaderboard from "./components/Leaderboard";
import StatsPanel from "./components/StatsPanel";
import LiveStatsPanel from "./components/LiveStatsPanel";
import { useState, useRef, useEffect } from "react";
import { submitGameResult } from "./api/scoreApi";
import { RegisterForm } from "./components/RegisterForm";
import { LoginForm } from "./components/LoginForm";
import { useAuth } from "./context/useAuth";
import RoomLobby from "./components/RoomLobby";
import MultiPlayerGame from "./components/MultiPlayerGame";
import { RoomSocketProvider, useRoomSocket } from "./context/RoomContext";

export function App() {
  const { isAuthenticated, username, token, logout } = useAuth();
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        {authMode === "login" ? (
          <LoginForm onSwitchToRegister={() => setAuthMode("register")} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setAuthMode("login")} />
        )}
      </div>
    );
  }

  return <Game username={username} token={token} onLogout={logout}></Game>;
}

export function Game({ username, token, onLogout }) {
  const [mode, setMode] = useState("select");
  const [roomCode, setRoomCode] = useState(null);
  const [difficulty, setDifficulty] = useState("easy");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const {
    board,
    gameStatus,
    flagsUsed,
    minesTotal,
    startTime,
    endTime,
    clicks,
    total3BV,
    achieved3BV,
    handleCellClick,
    handleCellRightClick,
    resetGame,
  } = useMinesweeper(difficulty);

  const elapsedSeconds = useTimer(startTime, gameStatus);
  const finalSeconds =
    endTime && startTime
      ? Math.floor((endTime - startTime) / 1000)
      : Math.floor(elapsedSeconds);

  const submitted = useRef(false);
  const [resultSaved, setResultSaved] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if ((gameStatus === "won" || gameStatus === "lost") && !submitted.current) {
      submitted.current = true;
      submitGameResult(
        token,
        difficulty,
        gameStatus === "won",
        gameStatus === "won" ? finalSeconds : null,
      )
        .then(() => setRefreshKey((k) => k + 1))
        .catch((err) => console.error("Nepavyko išsaugoti rezultato", err));
    }
  }, [gameStatus, token, difficulty, finalSeconds]);

  const handleReset = () => {
    submitted.current = false;
    setResultSaved(false);
    setSaveError(null);
    resetGame();
  };

  function handleDifficultyChange(newDifficulty) {
    setDifficulty(newDifficulty);
    submitted.current = false;
    setResultSaved(false);
    setSaveError(null);
    resetGame(newDifficulty);
  }

  const showLiveStats = gameStatus !== "ready";

  if (mode === "select") {
    return (
      <ModeSelect
        username={username}
        onLogout={onLogout}
        onSelectSolo={() => setMode("solo")}
        onSelectMultiplayer={() => setMode("mp-lobby")}
      />
    );
  }

  if (mode === "mp-lobby") {
    return (
      <RoomLobby
        onRoomReady={(code) => {
          setRoomCode(code);
          setMode("mp-waiting");
        }}
      />
    );
  }

  if (mode === "mp-waiting" || mode === "mp-playing") {
    return (
      <WaitingOrGame
        roomCode={roomCode}
        username={username}
        onBack={() => setMode("select")}
        token={token}
      />
    );
  }
  if (mode === "solo") {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-800 text-black dark:text-white transition-colors">
        <div className="min-h-screen flex items-center justify-center gap-8">
          <div className="w-64">
            {showLiveStats && (
              <LiveStatsPanel
                elapsedSeconds={elapsedSeconds}
                clicks={clicks}
                total3BV={total3BV}
                achieved3BV={achieved3BV}
              ></LiveStatsPanel>
            )}
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="flex justify-between w-full">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                Sveikas, {username}
              </span>
              <button
                onClick={onLogout}
                className="text-sm text-red-600 dark:text-red-400 underline"
              >
                Atsijungti
              </button>
              <button onClick={() => setDarkMode((prev) => !prev)}>
                {darkMode ? "Light" : "Dark"}
              </button>
            </div>

            <h1 className="text-2xl font-bold">Minesweeper</h1>
            <h1>GAMEMODES</h1>
            <div className="flex gap-5 font-semibold">
              <button
                className="bg-green-400 rounded-xl px-2 py-1 hover:bg-green-500 cursor-pointer"
                onClick={() => handleDifficultyChange("easy")}
              >
                Easy
              </button>
              <button
                className="bg-yellow-400 rounded-xl px-2 py-1 hover:bg-yellow-500 cursor-pointer"
                onClick={() => handleDifficultyChange("medium")}
              >
                Medium
              </button>
              <button
                className="bg-red-500 rounded-xl px-2 py-1 hover:bg-red-600 cursor-pointer"
                onClick={() => handleDifficultyChange("hard")}
              >
                Hard
              </button>
            </div>

            <div className="flex gap-6 text-lg font-mono">
              <span>💣 {minesTotal - flagsUsed}</span>
              <span>⏱️ {finalSeconds}s</span>
              <span>
                {gameStatus === "won" && "Laimėjai!"}
                {gameStatus === "lost" && "Pralaimėjai"}
                {gameStatus === "playing" && "Žaidžiama"}
                {gameStatus === "ready" && "Pradėti"}
              </span>
            </div>

            <div className="w-250 h-150 flex items-center justify-center bg-white dark:bg-gray-700 outline-1 outline-black dark:outline-gray-500 shadow overflow-auto">
              <Board
                board={board}
                onCellClick={handleCellClick}
                onCellRightClick={handleCellRightClick}
              />
            </div>

            {resultSaved && (
              <p className="text-green-700 dark:text-green-400 text-sm">
                Rezultatas išsaugotas!
              </p>
            )}
            {saveError && (
              <p className="text-red-600 dark:text-red-400 text-sm">
                {saveError}
              </p>
            )}

            <button
              onClick={handleReset}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Naujas žaidimas
            </button>
          </div>

          <div className="flex flex-col gap-4"></div>
          <StatsPanel
            token={token}
            difficulty={difficulty}
            refreshKey={refreshKey}
          />
          <Leaderboard difficulty={difficulty} refreshKey={refreshKey} />
        </div>
      </div>
    );
  }
}

function ModeSelect({ username, onLogout, onSelectSolo, onSelectMultiplayer }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <span>Sveikas, {username}</span>
      <h1 className="text-2xl font-bold">Minesweeper</h1>
      <button
        onClick={onSelectSolo}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Žaisti vienam
      </button>
      <button
        onClick={onSelectMultiplayer}
        className="px-4 py-2 bg-purple-600 text-white rounded"
      >
        1v1
      </button>
      <button onClick={onLogout} className="text-sm text-red-600 underline">
        Atsijungti
      </button>
    </div>
  );
}

function WaitingOrGame({ roomCode, username, onBack, token }) {
  return (
    <RoomSocketProvider roomCode={roomCode} username={username} token={token}>
      <RoomScreen onBack={onBack} username={username}></RoomScreen>
    </RoomSocketProvider>
  );
}

function RoomScreen({ onBack, username }) {
  const { room, connected } = useRoomSocket();
  const opponentJoined = room?.player1Username && room?.player2Username;

  if (!opponentJoined) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2>Kambario kodas: {room?.code}</h2>
        <p>Pasidalink kodu su draugu</p>
        <p>{connected ? "Laukiama priešininko..." : "Jungiamasi..."}</p>
        <button onClick={onBack} className="text-sm underline">
          Grįžti
        </button>
      </div>
    );
  }

  return <MultiPlayerGame username={username}></MultiPlayerGame>;
}
