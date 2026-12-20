import { useState } from "react";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/useAuth";

export function RegisterForm({ onSwitchToLogin }) {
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
      const { token, username: uname } = await registerUser(username, password);
      setAuth(token, uname);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-72">
      <h2 className="text-xl font-bold">Registracija</h2>
      <input
        type="text"
        placeholder="Vartotojo vardas (3-20 simb.)"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="border rounded px-3 py-2"
      />
      <input
        type="password"
        placeholder="Slaptažodis (min 6 simb.)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border rounded px-3 py-2"
      />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-green-600 text-white rounded py-2 hover:bg-green-700 disabled:opacity-50"
      >
        {loading ? "Registruojama..." : "Registruotis"}
      </button>
      <p className="text-sm text-center">
        Jau turi paskyrą?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-blue-600 underline"
        >
          Prisijungti
        </button>
      </p>
    </form>
  );
}
