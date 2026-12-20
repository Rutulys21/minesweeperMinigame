import { useState } from "react";
import { loginUser } from "../api/authApi";
import { useAuth } from "../context/useAuth";

export function LoginForm({ onSwitchToRegister }) {
  const { loginUser: setAuth } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { token, username: uname } = await loginUser(username, password);
      setAuth(token, uname);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-72">
      <h2 className="text-xl font-bold">Prisijungti</h2>
      <input
        type="text"
        placeholder="Vartotojo vardas"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="border rounded px-3 py-2"
      />
      <input
        type="password"
        placeholder="Slaptažodis"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border rounded px-3 py-2"
      />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white rounded py-2 hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Jungiamasi..." : "Prisijungti"}
      </button>
      <p className="text-sm text-center">
        Neturi paskyros?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-blue-600 underline"
        >
          Registruotis
        </button>
      </p>
    </form>
  );
}
