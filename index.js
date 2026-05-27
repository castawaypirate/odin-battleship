import GameController from "./gamecontroller.js";
import { PlayerType } from "./player-type.js";

const controller = new GameController();
controller.newGame(PlayerType.Real, PlayerType.Real);

function renderGameBoard() {
  let { targetGrid, oceanGrid } = controller.currentGameBoard();

  const target = document.querySelector(".target");
  renderGrid(target, targetGrid);

  const ocean = document.querySelector(".ocean");
  renderGrid(ocean, oceanGrid);
}

function renderGrid(el, grid) {
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 11; j++) {
      const cell = document.createElement("div");
      if (i === 0 && j === 0) {
        el.append(cell);
      } else if (j !== 0 && i === 0) {
        el.append(cell);
        cell.classList.add("number");
        cell.textContent = j;
        el.append(cell);
      } else if (j === 0 && i !== 0) {
        cell.classList.add("letter");
        cell.textContent = String.fromCharCode(i + 64);
        el.append(cell);
      } else {
        cell.classList.add("grid-cell");
        el.append(cell);
      }
    }
  }
}

renderGameBoard();
