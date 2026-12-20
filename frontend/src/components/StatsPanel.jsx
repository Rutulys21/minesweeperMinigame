import { useEffect, useState } from "react";
import { fetchStats } from "../api/scoreApi";

function StatsPanel({ token, difficulty, refreshKey }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats(token, difficulty)
      .then(setStats)
      .catch(() => setStats(null));
  }, [token, difficulty, refreshKey]);

  if (!stats) return null;

  return (
    <div className="w-64 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <h3 className="font-bold mb-2 dark:text-white">
        📊 Statistika ({difficulty})
      </h3>
      <div className="text-sm flex flex-col gap-1 dark:text-gray-200">
        <div className="flex justify-between">
          <span>Laimėjimai:</span>
          <span className="font-mono text-green-600">{stats.wins}</span>
        </div>
        <div className="flex justify-between">
          <span>Pralaimėjimai:</span>
          <span className="font-mono text-red-600">{stats.losses}</span>
        </div>
        <div className="flex justify-between">
          <span>Win rate:</span>
          <span className="font-mono">{stats.winRatePercent}%</span>
        </div>
        <div className="flex justify-between">
          <span>Geriausias laikas:</span>
          <span className="font-mono">
            {stats.bestTimeSeconds !== null ? `${stats.bestTimeSeconds}s` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default StatsPanel;
