export function createEmptyBoard(rows, cols) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      neighborMines: 0,
    })),
  );
}

export function placeMines(board, mineCount, safeRow, safeCol) {
  const rows = board.length;
  const cols = board[0].length;
  // Gili lentos kopija. Lenta map row. Row map cell, o cells užpildome
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));

  // Set draudžiamų langelių koordinačių (Negalime dėti minos).
  const forbidden = new Set();
  // Į draudžiamus įtraukiame safeRow, safeCol ir visus aplinkinius langelius (8 kaimynus).
  // Delta row ir delta col nuo -1 iki 1 gauna 9 grid
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      // Koordintatės pridedamos kur saugu
      forbidden.add(`${safeRow + dr},${safeCol + dc}`);
    }
  }

  let placed = 0;
  while (placed < mineCount) {
    // Atsitiktinai pasirink eilutę nuo 0 iki rows - 1.
    const r = Math.floor(Math.random() * rows);
    // Atsitiktinai pasirink stulpelį nuo 0 iki cols - 1.
    const c = Math.floor(Math.random() * cols);
    // Coordinate
    const key = `${r},${c}`;

    if (forbidden.has(key) || newBoard[r][c].isMine) continue;

    newBoard[r][c].isMine = true;
    placed++;
  }

  return calculateNeighborMines(newBoard);
}

export function getNeighbors(board, row, col) {
  const rows = board.length;
  const cols = board[0].length;
  const neighbors = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      // Continue nes čia butu mūsų koordinatė, o mums reikia kvadrato aplink 8 squares.
      if (dr === 0 && dc === 0) continue;

      // Neighbor row
      const nr = row + dr;
      // Neighbor col
      const nc = col + dc;

      // Skipiname pagal ribas, kad negautume klaidos
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        // push prideda į galą.
        neighbors.push([nr, nc]);
      }
    }
  }
  return neighbors;
}

function calculateNeighborMines(board) {
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));

  // Einame per visą lentą
  for (let r = 0; r < newBoard.length; r++) {
    for (let c = 0; c < newBoard[0].length; c++) {
      // Ar šita coordinatė mina (nerūpi)
      if (newBoard[r][c].isMine) continue;
      // gauname kaimynus
      const neighbors = getNeighbors(board, r, c);
      // Filtro sąlyga: destructured coordinatės, Ar jos minos? Kiek jų aplink mūsų parinktą cell.
      newBoard[r][c].neighborMines = neighbors.filter(
        ([nr, nc]) => newBoard[nr][nc].isMine,
      ).length;
    }
  }
  return newBoard;
}
// Flood fill metodas (rekursija)
export function revealCells(board, row, col) {
  // Kopija, nes nenorime keisti originalo
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));

  function flood(r, c) {
    // Tikriname ribas
    if (r < 0 || r >= newBoard.length || c < 0 || c >= newBoard[0].length)
      return;
    // Gauname dabartinį langelį
    const cell = newBoard[r][c];
    // Ar langelis atidengtas arba pažymėtas? (Nerūpi mums)
    if (cell.isRevealed || cell.isFlagged) return;

    // Atidengiame langelį
    cell.isRevealed = true;

    // Ar yra minų ar pats langelis mina?
    if (cell.neighborMines === 0 && !cell.isMine) {
      // Paimame kaimyninius cells, kiekvienam jam darom flood (Paima kaimyno kaimyną ir KOL SĄLYGOS PEREIS, vykdys flood, kur galiausiai sustos)
      // Nes pasieks pabaigą čia: if(cell.isRevealed || cell.isFlagged) return;
      getNeighbors(newBoard, r, c).forEach(([nr, nc]) => flood(nr, nc));
    }
  }

  flood(row, col);
  return newBoard;
}

export function revealMines(board) {
  return board.map((row) =>
    row.map((cell) => (cell.isMine ? { ...cell, isRevealed: true } : cell)),
  );
}

// Ar kiekvienas langelis yra dabar: minos ir revealed? -> Win jeigu kažkas ne revealed -> žaidimas tęsiasi
export function checkWin(board) {
  return board.every((row) =>
    row.every((cell) => cell.isMine || cell.isRevealed),
  );
}
