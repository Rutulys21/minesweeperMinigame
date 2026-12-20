// Randa VISUS "komponentus" lentoje: kiekvienas "opening" (jungtinė nulinių
// langelių sritis + jos numeruoti pakraščiai) skaičiuojamas kaip VIENAS 3BV
// vienetas, o kiekvienas atskiras, nesujungtas numeruotas langelis - kaip
// atskiras vienetas. Grąžina masyvą komponentų, kur kiekvienas komponentas
// yra masyvas [row, col] koordinačių, priklausančių tam komponentui.
export function calculateComponents(board) {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () =>
    new Array(cols).fill(false),
  );
  const components = [];

  function getNeighbors(r, c) {
    const result = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) result.push([nr, nc]);
      }
    }
    return result;
  }

  // 1. Surandame visas "opening" grupes:
  // sujungtus 0-langelius ir visus jų numeruotus kaimynus.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      // Paimame dabartinį langelį iš board.

      // Praleidžiame langelį, jeigu:
      // - jis jau priklauso kitam komponentui,
      // - tai mina,
      // - tai nėra 0-langelis.
      //
      // Naują opening paiešką galime pradėti tik nuo dar neaplankyto 0-langelio.
      if (visited[r][c] || cell.isMine || cell.neighborMines !== 0) continue;

      // Čia kaupsime visus langelius, priklausančius vienam opening komponentui:
      // visus sujungtus 0-langelius ir jų numeruotus kaimynus.
      const componentCells = [];

      // BFS eilė. Pradedame nuo rasto 0-langelio.
      const queue = [[r, c]];

      // Iš karto pažymime pradinį langelį kaip aplankytą,
      // kad jo neapdorotume dar kartą.
      visited[r][c] = true;

      // Kol BFS eilėje yra dar neapdorotų 0-langelių.
      while (queue.length > 0) {
        // Paimame pirmą 0-langelį iš eilės.
        const [cr, cc] = queue.shift();

        // Pridedame dabartinį 0-langelį prie opening komponento.
        componentCells.push([cr, cc]);

        // Pereiname per visus dabartinio langelio kaimynus.
        for (const [nr, nc] of getNeighbors(cr, cc)) {
          // Praleidžiame, jeigu kaimynas jau aplankytas
          // arba jeigu jame yra mina.
          if (visited[nr][nc] || board[nr][nc].isMine) continue;

          // Pažymime kaimyną kaip aplankytą.
          visited[nr][nc] = true;

          // Bet kuris ne-mininis 0-langelio kaimynas priklauso tam pačiam
          // opening komponentui, nes Minesweeper jį automatiškai atidengia.
          componentCells.push([nr, nc]);

          // Jei kaimynas taip pat yra 0, per jį tęsiame flood fill/BFS,
          // nes jo aplinkoje gali būti dar daugiau automatiškai atsidengiančių langelių.
          if (board[nr][nc].neighborMines === 0) {
            queue.push([nr, nc]);
          }
        }
      }

      // Surastą opening regioną išsaugome kaip vieną 3BV komponentą.
      components.push(componentCells);
    }
  }

  // 2. Likę nepažymėti, ne-mininiai langeliai - kiekvienas savo atskiras komponentas
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!visited[r][c] && !board[r][c].isMine) {
        components.push([[r, c]]);
        visited[r][c] = true;
      }
    }
  }

  return components;
}

export function calculateTotal3BV(components) {
  return components.length;
}

// Kiek komponentų PILNAI atidengta dabartinėje board būsenoje
export function calculateAchieved3BV(board, components) {
  let achieved = 0;
  for (const component of components) {
    const fullyRevealed = component.every(([r, c]) => board[r][c].isRevealed);
    if (fullyRevealed) achieved++;
  }
  return achieved;
}
