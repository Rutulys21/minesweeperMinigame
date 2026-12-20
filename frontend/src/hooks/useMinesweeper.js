import { useReducer, useCallback } from "react";
import {
  createEmptyBoard,
  placeMines,
  revealCells,
  revealMines,
  checkWin,
} from "../utils/minesweeperLogic";
import {
  calculateComponents,
  calculateTotal3BV,
  calculateAchieved3BV,
} from "../utils/3bv";

const DIFFICULTIES = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
};

// Susikuriame pradinę žaidimo būseną
function createInitialState(difficulty) {
  const config = DIFFICULTIES[difficulty];
  return {
    difficulty,
    config,
    board: createEmptyBoard(config.rows, config.cols),
    gameStatus: "ready", // ready | playing | won | lost
    minesPlaced: false,
    flagsUsed: 0,
    startTime: null,
    endTime: null,
    clicks: 0,
    components: [],
    total3BV: 0,
    achieved3BV: 0,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "RESET": /* <- action.type*/ {
      return createInitialState(action.difficulty ?? state.difficulty);
    }

    case "REVEAL_CELL": {
      if (state.gameStatus === "won" || state.gameStatus === "lost")
        return state;

      const clickedCell = state.board[action.row][action.col];
      if (clickedCell.isRevealed || clickedCell.isFlagged) return state;

      let workingBoard = state.board;
      let minesPlaced = state.minesPlaced;
      let startTime = state.startTime;
      let components = state.components;
      let total3BV = state.total3BV;

      // Minos generuojamos TIK per pirmą click'ą, ir tik čia, be jokių ref'ų
      if (!minesPlaced) {
        workingBoard = placeMines(
          state.board,
          state.config.mines,
          action.row,
          action.col,
        );
        minesPlaced = true;
        startTime = Date.now();
        components = calculateComponents(workingBoard);
        total3BV = calculateTotal3BV(components);
      }

      const newClicks = state.clicks + 1;

      if (workingBoard[action.row][action.col].isMine) {
        const finalBoard = revealMines(workingBoard);
        return {
          ...state,
          board: finalBoard,
          minesPlaced,
          startTime,
          components,
          total3BV,
          clicks: newClicks,
          gameStatus: "lost",
          achieved3BV: calculateAchieved3BV(finalBoard, components),
          endTime: Date.now(),
        };
      }

      const newBoard = revealCells(workingBoard, action.row, action.col);
      const won = checkWin(newBoard);

      return {
        ...state,
        board: newBoard,
        minesPlaced,
        startTime,
        components,
        total3BV,
        gameStatus: won ? "won" : "playing",
        clicks: newClicks,
        achieved3BV: calculateAchieved3BV(newBoard, components),
        endTime: won ? Date.now() : state.endTime,
      };
    }

    case "TOGGLE_FLAG": {
      if (state.gameStatus === "won" || state.gameStatus === "lost")
        return state;

      const { row, col } = action;
      const cell = state.board[row][col];
      if (cell.isRevealed) return state;

      const newBoard = state.board.map((r) => r.map((c) => ({ ...c })));
      const willFlag = !cell.isFlagged;
      newBoard[row][col].isFlagged = willFlag;

      return {
        ...state,
        board: newBoard,
        flagsUsed: state.flagsUsed + (willFlag ? 1 : -1),
      };
    }

    default:
      return state;
  }
}

export function useMinesweeper(difficulty = "easy") {
  const [state, dispatch] = useReducer(reducer, difficulty, createInitialState);

  const handleCellClick = useCallback((row, col) => {
    dispatch({ type: "REVEAL_CELL", row, col });
  }, []);

  const handleCellRightClick = useCallback((row, col, event) => {
    event.preventDefault();
    dispatch({ type: "TOGGLE_FLAG", row, col });
  }, []);

  const resetGame = useCallback(
    (newDifficulty = difficulty) => {
      dispatch({ type: "RESET", difficulty: newDifficulty });
    },
    [difficulty],
  );

  return {
    board: state.board,
    gameStatus: state.gameStatus,
    flagsUsed: state.flagsUsed,
    minesTotal: state.config.mines,
    startTime: state.startTime,
    endTime: state.endTime,
    clicks: state.clicks,
    total3BV: state.total3BV,
    achieved3BV: state.achieved3BV,
    handleCellClick,
    handleCellRightClick,
    resetGame,
  };
}
