import { useState } from "react";

function WinModal({ onSubmit, onSkip, timeSeconds }) {
  const [username, setUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!username) {
      setError("Įvesk vardą");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(username.trim());
    } catch (error) {
      setError(error.message());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 w-80 text-center flex flex-col gap-3">
        <h2 className="text-xl font-bold">
          Laimėjai per {timeSeconds} sekundžių!
        </h2>
        <input
          type="text"
          placeholder="Tavo vardas"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="border px-3 py-2"
          maxLength={20}
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-2">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 bg-blue-600 text-white py-2 hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Siunčiama..." : "Išsaugoti rezultatą"}
          </button>
          <button
            onClick={onSkip}
            className="px-5 py-2 text-gray-900 bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
          >
            Praleisti
          </button>
        </div>
      </div>
    </div>
  );
}

export default WinModal;
