import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { createRoom, joinRoom } from "../api/roomApi";

export default function RoomLobby({ onRoomReady }) {
  const { token } = useAuth();
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    setError("");
    try {
      const room = await createRoom(token);
      onRoomReady(room.code);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setLoading(true);
    setError("");
    try {
      const room = await joinRoom(joinCode.trim().toUpperCase(), token);
      onRoomReady(room.code);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="room-lobby">
      <h2>1v1 žaidimas</h2>
      <button onClick={handleCreate} disabled={loading}>
        Sukurti kambarį
      </button>

      <div className="join-row">
        <input
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          placeholder="Kodas"
          maxLength={6}
        ></input>
        <button onClick={handleJoin} disabled={loading}>
          Prisijungti
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
