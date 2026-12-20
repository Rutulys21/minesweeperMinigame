import { useEffect, useState } from "react";
import { fetchLeaderboard } from "../api/scoreApi";

function Leaderboard({ difficulty, refreshKey }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboard(difficulty)
      .then(setScores)
      .catch(() => setScores([]))
      .finally(() => setLoading(false));
  }, [difficulty, refreshKey]); // refreshKey leidžia priverstinai perkrauti po naujo score

  return (
    <div className="w-64 shadow p-4 bg-white text-black dark:bg-black dark:text-white">
      <h3 className="font-bold mb-2 text-center">Top 10 ({difficulty})</h3>
      {loading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Kraunama...</p>
      ) : scores.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Kol kas nėra rezultatų
        </p>
      ) : (
        <ol className="text-sm flex flex-col gap-1">
          {scores.map((s, i) => (
            <li key={s.id} className="flex justify-between">
              <span>
                {i + 1}. {s.username}
              </span>
              <span className="font-mono">{s.timeSeconds}s</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default Leaderboard;
