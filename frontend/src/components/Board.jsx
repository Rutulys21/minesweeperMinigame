import Cell from "./Cell";

function Board({ board, onCellClick, onCellRightClick }) {
  return (
    <div className="inline-block border-2 border-gray-600 bg-gray-300">
      {board.map((row, rowIndex) => (
        <div key={rowIndex} className="flex">
          {row.map((cell, colIndex) => (
            <Cell
              key={colIndex}
              cell={cell}
              onClick={() => onCellClick(rowIndex, colIndex)}
              onRightClick={(e) => onCellRightClick(rowIndex, colIndex, e)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default Board;
