function Cell({ cell, onClick, onRightClick }) {
  const numberColors = {
    1: "text-blue-600",
    2: "text-green-600",
    3: "text-red-600",
    4: "text-purple-800",
    5: "text-yellow-700",
    6: "text-cyan-600",
    7: "text-black",
    8: "text-gray-600",
  };

  let content = "";
  if (cell.isFlagged && !cell.isRevealed) {
    content = "🚩";
  } else if (cell.isRevealed) {
    if (cell.isMine) {
      content = "💣";
    } else if (cell.neighborMines > 0) {
      content = cell.neighborMines;
    }
  }

  const baseClasses =
    "w-8 h-8 flex items-center justify-center font-bold text-sm select-none border border-gray-800";
  const revealedClasses = cell.isRevealed
    ? cell.isMine
      ? "bg-red-500"
      : "bg-gray-200"
    : "bg-gray-400 hover:bg-gray-300 cursor-pointer active:bg-gray-350";

  return (
    <div
      className={`${baseClasses} ${revealedClasses} ${
        numberColors[cell.neighborMines] || ""
      }`}
      onClick={onClick}
      onContextMenu={onRightClick}
    >
      {content}
    </div>
  );
}
export default Cell;
