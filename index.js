import GameController from "./gamecontroller.js";
import { PlayerType } from "./player-type.js";

window.addEventListener("load", () => {
  document.body.classList.add("is-loaded");
});

const controller = new GameController();

const gameButton = document.querySelector("#game-button");
gameButton.textContent = "New Game";
const gameDialog = document.querySelector("#game-dialog");
const gameOverDialog = document.querySelector("#game-over-dialog");
const shipsContainer = document.querySelector(".ships-container");

let abortController = new AbortController();

let targetGrid;
let target = document.querySelector(".target");
let oceanGrid;
let ocean = document.querySelector(".ocean");
let placedShips;
let overlaps = false;

let logs = document.querySelector(".log-reports");

let targetCells;
let oceanCells;

let upperX;
let upperY;

let lowerX;
let lowerY;

let start = [];

let inside = false;
let isDragging = false;

let cursor = {
  x: null,
  y: null,
};

let currentCursor = {
  x: null,
  y: null,
};

let ship = {
  dom: null,
  type: null,
  length: null,
  alignment: null,
  x: null,
  y: null,
};

async function renderGameBoard() {
  placedShips = {};
  document.querySelector(".gameboard").classList.remove("is-hidden");
  targetGrid = controller.getCurrentGameBoard().targetGrid;
  oceanGrid = controller.getCurrentGameBoard().oceanGrid;

  await renderShips();

  renderTargetGrid(target, targetGrid);
  renderOceanGrid(ocean, oceanGrid);

  upperX = oceanCells[0].getBoundingClientRect().left;
  upperY = oceanCells[0].getBoundingClientRect().top;

  lowerX =
    oceanCells[oceanCells.length - 1].getBoundingClientRect().left +
    oceanCells[oceanCells.length - 1].getBoundingClientRect().width;
  lowerY =
    oceanCells[oceanCells.length - 1].getBoundingClientRect().top +
    oceanCells[oceanCells.length - 1].getBoundingClientRect().height;
}

function renderTargetGrid(target, grid) {
  renderGrid(target, grid);

  targetCells = target.querySelectorAll(".grid-cell");

  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      let index = i * 10 + j;
      targetCells[index].dataset.row = i;
      targetCells[index].dataset.col = j;
      if (grid[i][j] === 6) {
        targetCells[index].innerHTML =
          `<span class="material-symbols-outlined hit">my_location</span>`;
        targetCells[index].classList.remove("awaiting-fire");
      } else if (grid[i][j] === 7) {
        targetCells[index].innerHTML =
          `<span class="material-symbols-outlined miss">circle</span>`;
        targetCells[index].classList.remove("awaiting-fire");
      }
    }
  }
}

function renderOceanGrid(ocean, grid) {
  renderGrid(ocean, grid);
  oceanCells = ocean.querySelectorAll(".grid-cell");

  const ships = document.querySelectorAll(".ship");
  for (let placedType of Object.keys(
    controller.getCurrentGameBoard().placedShips,
  )) {
    let placed = controller.getCurrentGameBoard().placedShips[placedType];
    let placedDom = Array.from(ships).find((item) => {
      return item.dataset.shipType === placedType;
    });

    ship = {
      dom: placedDom,
      type: placedType,
      length: placed.ship.length,
      alignment: placed.alignment,
    };

    ship.dom.style.position = "absolute";

    if (ship.alignment === "v") {
      let shipWidth = ship.dom.getBoundingClientRect().width + "px";
      ship.dom.style.width = ship.dom.getBoundingClientRect().height + "px";
      ship.dom.style.height = shipWidth;

      const shipImg = ship.dom.querySelector("img");
      shipImg.style.transform = "rotate(0)";
    }

    deployShip(ship, placed.start);

    ship = {
      dom: null,
      type: null,
      length: null,
      alignment: null,
      x: null,
      y: null,
    };
  }

  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === 6) {
        let index = i * 10 + j;
        oceanCells[index].innerHTML =
          `<span class="material-symbols-outlined hit">close</span>`;
      } else if (grid[i][j] === 7) {
        let index = i * 10 + j;
        oceanCells[index].innerHTML =
          `<span class="material-symbols-outlined miss">circle</span>`;
      }
    }
  }
}

function renderGrid(el, grid) {
  el.innerHTML = "";
  for (let i = 0; i < grid.length + 1; i++) {
    for (let j = 0; j < grid.length + 1; j++) {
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

async function renderShips() {
  const response = await fetch("./ships.json");
  const shipsData = await response.json();
  shipsContainer.innerHTML = "";
  for (let sh of shipsData) {
    const div = document.createElement("div");
    div.classList.add("ship");
    div.dataset.shipType = sh.type;
    div.dataset.shipLength = sh.length;
    const img = document.createElement("img");
    img.src = `./assets/${sh.name}.png`;
    img.alt = `${sh.name}`;
    div.appendChild(img);
    shipsContainer.appendChild(div);
  }
}

function handleShipPlacement(event) {
  if (
    event.target.parentNode.classList &&
    event.target.parentNode.classList.contains("ship") &&
    ship.dom === null
  ) {
    cursor = {
      x: event.clientX,
      y: event.clientY,
    };

    let grabbedShip = event.target.parentNode;
    let currentAlignment;

    if (
      grabbedShip.getBoundingClientRect().width >
      grabbedShip.getBoundingClientRect().height
    ) {
      currentAlignment = "h";
    } else {
      currentAlignment = "v";
    }

    ship = {
      dom: grabbedShip,
      type: grabbedShip.dataset.shipType,
      length: parseInt(grabbedShip.dataset.shipLength),
      alignment: currentAlignment,
      x: grabbedShip.getBoundingClientRect().left,
      y: grabbedShip.getBoundingClientRect().top,
    };
    isDragging = true;
    event.target.style.cursor = "grabbing";

    // remove ship from oceanGrid if it is already placed
    let placedShip = controller.getPlacedShipByType(parseInt(ship.type));
    if (placedShip) {
      // controller.removeShipFromOceanGrid(parseInt(ship.type), placedShipIndex);
      controller.removeShipFromOceanGrid(parseInt(ship.type));
      // remove occupied class and placed ship from placedShips
      for (let cell of placedShips[parseInt(ship.type)]) {
        cell.classList.remove("occupied");
      }
      delete placedShips[parseInt(ship.type)];

      if (Object.keys(placedShips).length !== 5) {
        gameButton.setAttribute("disabled", "");
      }
      // paint cells in case the user tries to lift ship which is already placed
      paintGridCells();
    }
  } else if (ship.dom !== null) {
    if (inside && !overlaps) {
      controller.placeShipOnOceanGrid(
        parseInt(ship.type),
        ship.length,
        ship.alignment,
        start,
      );

      deployShip(ship, start, event);

      ship = {
        dom: null,
        type: null,
        length: null,
        alignment: null,
        x: null,
        y: null,
      };
    }
  }
}

function deployShip(ship, start, event = null) {
  // center ships inside the cells that containing it
  let index = start[0] * 10 + start[1];
  let startCell = oceanCells[index];
  let occupiedCells = [];

  let container = null;
  if (ship.alignment === "h") {
    container = {
      height: startCell.getBoundingClientRect().height,
      width: startCell.getBoundingClientRect().width * ship.length,
    };

    for (let i = 0; i < ship.length; i++) {
      occupiedCells.push(oceanCells[index + i]);
    }
  } else {
    container = {
      height: startCell.getBoundingClientRect().height * ship.length,
      width: startCell.getBoundingClientRect().width,
    };

    for (let i = 0; i < ship.length; i++) {
      occupiedCells.push(oceanCells[index + i * 10]);
    }
  }

  let shipImgHeight = ship.dom
    .querySelector("img")
    .getBoundingClientRect().height;
  let shipDomHeight = ship.dom.getBoundingClientRect().height;
  let shipHeigthMargin = (shipDomHeight - shipImgHeight) / 2;

  let heightMargin = (container.height - shipImgHeight) / 2;

  ship.dom.style.top =
    startCell.getBoundingClientRect().top +
    heightMargin -
    shipHeigthMargin +
    "px";

  let shipImgWidth = ship.dom
    .querySelector("img")
    .getBoundingClientRect().width;

  let shipDomWidth = ship.dom.getBoundingClientRect().width;
  let shipWidthMargin = (shipDomWidth - shipImgWidth) / 2;

  let widthMargin = (container.width - shipImgWidth) / 2;

  ship.dom.style.left =
    startCell.getBoundingClientRect().left +
    widthMargin -
    shipWidthMargin +
    "px";

  if (event) {
    event.target.style.cursor = "grab";
  }
  inside = false;
  isDragging = false;
  start = [];

  for (let i = 0; i <= 99; i++) {
    oceanCells[i].style.backgroundColor = "white";
  }

  for (let cell of occupiedCells) {
    cell.classList.add("occupied");
  }
  placedShips[parseInt(ship.type)] = occupiedCells;

  // enable next commander button if first player placed ships, what happens if then second player places ships
  if (Object.keys(placedShips).length === 5) {
    gameButton.removeAttribute("disabled");
  }
}

function handleShipRotation(event) {
  if (event.code === "Space") {
    event.preventDefault();
    if (ship.dom !== null) {
      if (ship.alignment === "h") {
        ship.alignment = "v";
        let shipWidth = ship.dom.getBoundingClientRect().width + "px";
        ship.dom.style.width = ship.dom.getBoundingClientRect().height + "px";
        ship.dom.style.height = shipWidth;

        const shipImg = ship.dom.querySelector("img");
        shipImg.style.transform = "rotate(0)";

        const shipUpperRightX =
          ship.dom.getBoundingClientRect().left +
          ship.dom.getBoundingClientRect().height;

        let distance = {
          x: shipUpperRightX - currentCursor.x,
          y: currentCursor.y - ship.dom.getBoundingClientRect().top,
        };

        ship.dom.style.left = currentCursor.x - distance.y + "px";
        ship.dom.style.top = currentCursor.y - distance.x + "px";

        cursor = {
          x: currentCursor.x,
          y: currentCursor.y,
        };

        ship.x = currentCursor.x - distance.y;
        ship.y = currentCursor.y - distance.x;
      } else {
        ship.alignment = "h";
        let shipWidth = ship.dom.getBoundingClientRect().width + "px";
        ship.dom.style.width = ship.dom.getBoundingClientRect().height + "px";
        ship.dom.style.height = shipWidth;

        const shipImg = ship.dom.querySelector("img");
        shipImg.style.transform = "rotate(90deg)";

        const shipLowerLeftY =
          ship.dom.getBoundingClientRect().top +
          ship.dom.getBoundingClientRect().width;

        let distance = {
          x: currentCursor.x - ship.dom.getBoundingClientRect().x,
          y: shipLowerLeftY - currentCursor.y,
        };

        ship.dom.style.left = currentCursor.x - distance.y + "px";
        ship.dom.style.top = currentCursor.y - distance.x + "px";

        cursor = {
          x: currentCursor.x,
          y: currentCursor.y,
        };

        ship.x = currentCursor.x - distance.y;
        ship.y = currentCursor.y - distance.x;
      }
      paintGridCells();
    }
  }
}

function handleShipDrag(event) {
  if (ship.dom === null) return;

  currentCursor = {
    x: event.clientX,
    y: event.clientY,
  };

  let distance = {
    x: currentCursor.x - cursor.x,
    y: currentCursor.y - cursor.y,
  };

  ship.dom.style.position = "absolute";

  ship.dom.style.left = ship.x + distance.x + "px";
  ship.dom.style.top = ship.y + distance.y + "px";

  paintGridCells();
}

function paintGridCells() {
  const shipImg = ship.dom.querySelector("img");

  const shipUpperX = shipImg.getBoundingClientRect().left;
  const shipUpperY = shipImg.getBoundingClientRect().top;

  const shipLowerX = shipUpperX + shipImg.getBoundingClientRect().width;
  const shipLowerY = shipUpperY + shipImg.getBoundingClientRect().height;

  if (
    shipUpperX >= upperX &&
    shipUpperY >= upperY &&
    shipLowerX <= lowerX &&
    shipLowerY <= lowerY
  ) {
    if (ship.alignment === "h") {
      let shipStern = {
        x: shipUpperX,
        y: shipUpperY + shipImg.getBoundingClientRect().height / 2,
      };

      let minIndex;
      let min = Number.MAX_VALUE;
      for (let row = 0; row <= 9; row++) {
        for (let col = 0; col <= 9; col++) {
          let index = row * 10 + col;
          let oceanCell = {
            x: oceanCells[index].getBoundingClientRect().left,
            y: oceanCells[index].getBoundingClientRect().top,
          };
          if (oceanCell.x <= shipStern.x && oceanCell.y <= shipStern.y) {
            let minDistance = Math.hypot(
              shipStern.x - oceanCell.x,
              shipStern.y - oceanCell.y,
            );
            if (minDistance <= min) {
              start = [];
              start.push(row);
              start.push(col);
              minIndex = index;
              min = minDistance;
            }
          }
        }
      }

      overlaps = false;
      for (let i = 0; i < ship.length; i++) {
        let index = start[0] * 10 + start[1] + i;
        if (oceanCells[index].classList.contains("occupied")) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        for (let i = 0; i <= 99; i++) {
          if (i >= minIndex && i < minIndex + ship.length) {
            oceanCells[i].style.backgroundColor = "lime";
          } else {
            oceanCells[i].style.backgroundColor = "white";
          }
        }
      } else {
        for (let i = 0; i <= 99; i++) {
          oceanCells[i].style.backgroundColor = "white";
        }
      }
    } else {
      let shipProw = {
        x: shipUpperX + shipImg.getBoundingClientRect().width / 2,
        y: shipUpperY,
      };

      let minIndex;
      let min = Number.MAX_VALUE;
      for (let row = 0; row <= 9; row++) {
        for (let col = 0; col <= 9; col++) {
          let index = row * 10 + col;
          let oceanCell = {
            x: oceanCells[index].getBoundingClientRect().left,
            y: oceanCells[index].getBoundingClientRect().top,
          };
          if (oceanCell.x <= shipProw.x && oceanCell.y <= shipProw.y) {
            let minDistance = Math.hypot(
              shipProw.x - oceanCell.x,
              shipProw.y - oceanCell.y,
            );
            if (minDistance <= min) {
              start = [];
              start.push(row);
              start.push(col);
              minIndex = index;
              min = minDistance;
            }
          }
        }
      }

      overlaps = false;
      for (let i = 0; i < ship.length; i++) {
        let index = start[0] * 10 + start[1] + i * 10;
        if (oceanCells[index].classList.contains("occupied")) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        let shipIndices = [];

        for (let i = 0; i < ship.length; i++) {
          shipIndices.push(minIndex + i * 10);
        }

        for (let i = 0; i <= 99; i++) {
          if (shipIndices.includes(i)) {
            oceanCells[i].style.backgroundColor = "lime";
          } else {
            oceanCells[i].style.backgroundColor = "white";
          }
        }
      } else {
        for (let i = 0; i <= 99; i++) {
          oceanCells[i].style.backgroundColor = "white";
        }
      }
    }
    inside = true;
  } else {
    inside = false;
    for (let i = 0; i <= 99; i++) {
      oceanCells[i].style.backgroundColor = "white";
    }
  }
}

gameButton.addEventListener("click", newGame);

function newGame() {
  gameDialog.showModal();
}

document
  .querySelector("#versus-form")
  .addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    controller.newGame(
      { type: PlayerType.Real, name: formData.get("player-one") },
      { type: PlayerType.Real, name: formData.get("player-two") },
    );

    // console.log("versus");

    gameDialog.close();
    await renderGameBoard();

    initializeFirstCommander();
  });

document
  .querySelector("#ai-form")
  .addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    await controller.newGameAI({
      type: PlayerType.Real,
      name: formData.get("player-one"),
    });

    // console.log("ai");
    gameDialog.close();
    await renderGameBoard();

    initializeFirstCommanderAI();
  });

function initializeFirstCommander() {
  document.addEventListener("mousedown", handleShipPlacement);
  document.addEventListener("keydown", handleShipRotation);
  document.addEventListener("mousemove", handleShipDrag);
  gameButton.setAttribute("disabled", "");
  gameButton.textContent = "Next Commander";
  gameButton.removeEventListener("click", newGame);

  gameButton.addEventListener(
    "click",
    () => {
      hideBoardsForSwap(initializeSecondCommander);
    },
    { once: true },
  );

  const log1 = document.createElement("p");
  log1.textContent =
    "Click a ship to move it. Click again to place it on the ocean grid.";
  const log2 = document.createElement("p");
  log2.textContent = "Press SPACE while moving to rotate.";
  const log3 = document.createElement("p");
  log3.textContent =
    "When you have placed all your ships, press NEXT COMMANDER to allow the other player to place their ships.";
  const log4 = document.createElement("p");
  log4.textContent =
    "After pressing NEXT COMMANDER, the gameboard will be hidden so the players can swap seats. Press READY when the next player is sitting at the screen.";

  logs.prepend(log1);
  logs.prepend(log2);
  logs.prepend(log3);
  logs.prepend(log4);
}

function initializeFirstCommanderAI() {
  document.addEventListener("mousedown", handleShipPlacement);
  document.addEventListener("keydown", handleShipRotation);
  document.addEventListener("mousemove", handleShipDrag);
  gameButton.setAttribute("disabled", "");
  gameButton.textContent = "Battle";
  gameButton.removeEventListener("click", newGame);

  gameButton.addEventListener("click", battleAI);

  const log1 = document.createElement("p");
  log1.textContent =
    "Click a ship to move it. Click again to place it on the ocean grid.";
  const log2 = document.createElement("p");
  log2.textContent = "Press SPACE while moving to rotate.";
  const log3 = document.createElement("p");
  log3.textContent =
    "When you have placed all your ships, press BATTLE to start the game.";

  logs.prepend(log1);
  logs.prepend(log2);
  logs.prepend(log3);
}

async function initializeSecondCommander() {
  controller.getNextPlayer();
  await renderGameBoard();
  gameButton.setAttribute("disabled", "");
  gameButton.textContent = "Battle";

  gameButton.addEventListener(
    "click",
    () => {
      hideBoardsForSwap(battle);
    },
    { once: true },
  );

  const log = document.createElement("p");
  log.textContent =
    "When you have placed all your ships, press BATTLE to start the game.";
  logs.prepend(log);
}

async function battle() {
  document.removeEventListener("mousedown", handleShipPlacement);
  document.removeEventListener("mousemove", handleShipDrag);
  document.removeEventListener("keydown", handleShipRotation);

  const log1 = document.createElement("p");
  log1.textContent =
    "To launch a strike, click on a cell within the opponent's target grid.";
  const log2 = document.createElement("p");
  log2.textContent =
    "After you launch a strike, press NEXT COMMANDER for the other player's turn.";

  logs.prepend(log1);
  logs.prepend(log2);

  for (let cell of targetCells) {
    cell.classList.add("awaiting-fire");
  }

  // console.log("Player one board:");
  // controller.current.gameboard.printGrid(
  //   controller.current.gameboard.oceanGrid,
  // );
  //
  // console.log("\n");
  // console.log("Player two:");
  // controller.players[0].gameboard.printGrid(
  //   controller.players[0].gameboard.oceanGrid,
  // );

  await nextCommander();
}

async function battleAI() {
  document.removeEventListener("mousedown", handleShipPlacement);
  document.removeEventListener("mousemove", handleShipDrag);
  document.removeEventListener("keydown", handleShipRotation);
  gameButton.removeEventListener("click", battleAI);
  gameButton.textContent = "Next Commander";

  let ships = document.querySelectorAll(".ship");
  for (let ship of ships) {
    ship.querySelector("img").style.cursor = "default";
  }

  const log1 = document.createElement("p");
  log1.textContent =
    "To launch a strike, click on a cell within the opponent's target grid.";
  const log2 = document.createElement("p");
  log2.textContent =
    "After you launch a strike, press NEXT COMMANDER for AI's turn.";

  logs.prepend(log1);
  logs.prepend(log2);

  const currentTargetCells = target.querySelectorAll(".grid-cell");

  for (let cell of currentTargetCells) {
    if (!cell.querySelector("span")) {
      cell.classList.add("awaiting-fire");
      cell.addEventListener("click", launchStrike);
    }
  }

  gameButton.setAttribute("disabled", "");
  gameButton.addEventListener("click", aiTurn);

  // console.log("Player board:");
  // controller.current.gameboard.printGrid(
  //   controller.current.gameboard.oceanGrid,
  // );
  //
  // console.log("\n");
  // console.log("AI Board:");
  // controller.players[0].gameboard.printGrid(
  //   controller.players[0].gameboard.oceanGrid,
  // );
}

async function nextCommander() {
  gameButton.textContent = "Next Commander";

  gameButton.addEventListener(
    "click",
    () => {
      hideBoardsForSwap(nextCommander);
    },
    { signal: abortController.signal, once: true },
  );
  controller.getNextPlayer();

  await renderGameBoard();

  let ships = document.querySelectorAll(".ship");
  for (let ship of ships) {
    ship.querySelector("img").style.cursor = "default";
  }

  const currentTargetCells = target.querySelectorAll(".grid-cell");

  for (let cell of currentTargetCells) {
    if (!cell.querySelector("span")) {
      cell.classList.add("awaiting-fire");
      cell.addEventListener("click", launchStrike);
    }
  }
  gameButton.setAttribute("disabled", "");
}

async function aiTurn() {
  let aiTurnResults = controller.aiTurn(
    controller.players[0],
    controller.current,
  );

  const log1 = document.createElement("p");
  if (aiTurnResults.attackResult) {
    log1.textContent = `Player ${controller.players[0].name} launched an attack on (${String.fromCharCode(parseInt(aiTurnResults.firingCoor[0]) + 65)}, ${parseInt(aiTurnResults.firingCoor[1]) + 1}) and it was a hit.`;
  } else {
    log1.textContent = `Player ${controller.players[0].name} launched an attack on (${String.fromCharCode(parseInt(aiTurnResults.firingCoor[0]) + 65)}, ${parseInt(aiTurnResults.firingCoor[1]) + 1}) and it was a miss.`;
  }
  logs.prepend(log1);

  if (typeof aiTurnResults.attackResult === "string") {
    const log2 = document.createElement("p");
    log2.textContent = `Player ${controller.players[0].name} sank the enemy's ${aiTurnResults.attackResult}!`;
    logs.prepend(log2);
  }

  await renderGameBoard();

  let ships = document.querySelectorAll(".ship");

  for (let ship of ships) {
    ship.querySelector("img").style.cursor = "default";
  }

  const currentTargetCells = target.querySelectorAll(".grid-cell");

  for (let cell of currentTargetCells) {
    if (!cell.querySelector("span")) {
      cell.classList.add("awaiting-fire");
      cell.addEventListener("click", launchStrike);
    }
  }
  gameButton.setAttribute("disabled", "");

  const result = controller.isGameOverAI();
  if (result) {
    const log3 = document.createElement("p");
    log3.textContent = "Game Over!";
    logs.prepend(log3);

    const gameResults = gameOverDialog.querySelector(".game-results");
    gameResults.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = `The game is over. The winner is ${result.winner.name} and the loser is ${result.loser.name}.`;
    gameResults.appendChild(p);
    gameOverDialog.showModal();

    gameButton.removeEventListener("click", aiTurn);
    gameButton.removeAttribute("disabled");
  }
}

async function launchStrike(event) {
  event.target.removeEventListener("click", launchStrike);
  let response = controller.currentPlayerDeclaresAttack(
    event.target.dataset.row,
    event.target.dataset.col,
  );

  const log1 = document.createElement("p");
  if (response) {
    log1.textContent = `Player ${controller.current.name} launched an attack on (${String.fromCharCode(parseInt(event.target.dataset.row) + 65)}, ${parseInt(event.target.dataset.col) + 1}) and it was a hit.`;
  } else {
    log1.textContent = `Player ${controller.current.name} launched an attack on (${String.fromCharCode(parseInt(event.target.dataset.row) + 65)}, ${parseInt(event.target.dataset.col) + 1}) and it was a miss.`;
  }
  logs.prepend(log1);

  if (typeof response === "string") {
    const log2 = document.createElement("p");
    log2.textContent = `Player ${controller.current.name} sank the enemy's ${response}!`;
    logs.prepend(log2);
  }

  await renderGameBoard();

  let ships = document.querySelectorAll(".ship");
  for (let ship of ships) {
    ship.querySelector("img").style.cursor = "default";
  }

  const result = controller.isGameOver();
  if (result) {
    const log3 = document.createElement("p");
    log3.textContent = "Game Over!";
    logs.prepend(log3);

    const gameResults = gameOverDialog.querySelector(".game-results");
    gameResults.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = `The game is over. The winner is ${result.winner.name} and the loser is ${result.loser.name}.`;
    gameResults.appendChild(p);
    gameOverDialog.showModal();

    abortController.abort();
    abortController = new AbortController();
  }

  gameButton.removeAttribute("disabled");
}

function hideBoardsForSwap(onComplete) {
  target.innerHTML = "";
  ocean.innerHTML = "";
  shipsContainer.innerHTML = "";
  gameButton.textContent = "Ready";

  gameButton.addEventListener("click", onComplete, { once: true });
}

document.querySelector("#new-game-button").addEventListener("click", () => {
  logs.innerHTML = "";
  gameOverDialog.close();
  gameDialog.showModal();
});
