function LiveStatsPanel({ elapsedSeconds, clicks, total3BV, achieved3BV }) {
  const bv3PerSec =
    elapsedSeconds > 0 ? (achieved3BV / elapsedSeconds).toFixed(4) : "0.0000";
  const efficiency = clicks > 0 ? Math.round((achieved3BV / clicks) * 100) : 0;
  const estimatedTime =
    achieved3BV > 0
      ? ((elapsedSeconds / achieved3BV) * total3BV).toFixed(2)
      : "—";

  return (
    <div className="w-64 bg-white dark:bg-gray-800 rounded-lg shadow p-4 font-mono text-sm dark:text-gray-200">
      <h3 className="font-bold mb-2 font-sans dark:text-white">
        ⚡ Live stats
      </h3>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <span>Time:</span>
          <span>{elapsedSeconds.toFixed(3)}s</span>
        </div>
        <div className="flex justify-between">
          <span>Estimated time:</span>
          <span>{estimatedTime}</span>
        </div>
        <div className="flex justify-between">
          <span>3BV:</span>
          <span>
            {achieved3BV} / {total3BV}
          </span>
        </div>
        <div className="flex justify-between">
          <span>3BV/s:</span>
          <span>{bv3PerSec}</span>
        </div>
        <div className="flex justify-between">
          <span>Clicks:</span>
          <span>{clicks}</span>
        </div>
        <div className="flex justify-between">
          <span>Efficiency:</span>
          <span>{efficiency}%</span>
        </div>
      </div>
    </div>
  );
}

export default LiveStatsPanel;
