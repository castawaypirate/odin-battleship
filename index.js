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

const oceanGrid = document.querySelector(".ocean");
const oceanCells = oceanGrid.querySelectorAll(".grid-cell");

let upperX = oceanCells[0].getBoundingClientRect().left;
let upperY = oceanCells[0].getBoundingClientRect().top;

let lowerX =
  oceanCells[oceanCells.length - 1].getBoundingClientRect().left +
  oceanCells[oceanCells.length - 1].getBoundingClientRect().width;
let lowerY =
  oceanCells[oceanCells.length - 1].getBoundingClientRect().top +
  oceanCells[oceanCells.length - 1].getBoundingClientRect().height;

const ships = document.querySelectorAll(".ship");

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

document.addEventListener("mousedown", (event) => {
  if (
    event.target.parentNode.classList &&
    event.target.parentNode.classList.contains("ship")
  ) {
    cursor = {
      x: event.clientX,
      y: event.clientY,
    };

    ship = {
      dom: event.target.parentNode,
      type: event.target.parentNode.dataset.shipType,
      length: parseInt(event.target.parentNode.dataset.shipLength),
      alignment: "h",
      x: event.target.parentNode.getBoundingClientRect().left,
      y: event.target.parentNode.getBoundingClientRect().top,
    };

    isDragging = true;
  }

  if (ship.dom !== null) {
    if (inside) {
      ship.dom = null;
      inside = false;
      isDragging = false;
    }
  }
});

document.addEventListener("keydown", (event) => {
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
});

document.addEventListener("mousemove", (event) => {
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
});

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
              minIndex = index;
              min = minDistance;
            }
          }
        }
      }

      for (let i = 0; i <= 99; i++) {
        if (i >= minIndex && i < minIndex + ship.length) {
          oceanCells[i].style.backgroundColor = "red";
        } else {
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
              minIndex = index;
              min = minDistance;
            }
          }
        }
      }

      let shipIndices = [];

      for (let i = 0; i < ship.length; i++) {
        shipIndices.push(minIndex + i * 10);
      }

      for (let i = 0; i <= 99; i++) {
        if (shipIndices.includes(i)) {
          oceanCells[i].style.backgroundColor = "red";
        } else {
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

// cells.forEach((cell) => {
//   cell.addEventListener("mouseover", (event) => {
//     if (ship.dom) {
//       let currentCursor = {
//         x: event.clientX,
//         y: event.clientY,
//       };
//       console.log(currentCursor);
//       console.log(ship);
//     }
//   });
// });

// ships.forEach((ship) => {
//   ship.addEventListener("mousedown", (event) => {
//
//     cursor = {
//       x: event.clientX,
//       y: event.clientY,
//     };
//
//     ship = {
//       x: event.target.getBoundingClientRect().left,
//       y: event.target.getBoundingClientRect().top,
//     };
//
//     ship.style.position = "absolute";
//     ship.style.top = event.clientY;
//     ship.style.left = event.clientX;
//     // ship.id = "dragged-task";
//     // event.dataTransfer.effectAllowed = "move";
//     // event.dataTransfer.setData("ship", "");
//   });
// });

// document.addEventListener("mouseup", () => {
//   ship.dom = null;
//   console.log(ship);
// });

// cells.forEach((column) => {
//   column.addEventListener("dragover", movePlaceholder);
//   column.addEventListener("dragleave", (event) => {
//     // If we are moving into a child element,
//     // we aren't actually leaving the column
//     if (column.contains(event.relatedTarget)) return;
//     const placeholder = column.querySelector(".placeholder");
//     placeholder?.remove();
//   });
//   column.addEventListener("drop", (event) => {
//     event.preventDefault();
//
//     const draggedTask = document.getElementById("dragged-task");
//     const placeholder = column.querySelector(".placeholder");
//     if (!placeholder) return;
//     draggedTask.remove();
//     column.children[1].insertBefore(draggedTask, placeholder);
//     placeholder.remove();
//   });
// });

// function makePlaceholder(draggedTask) {
//   const placeholder = document.createElement("li");
//   placeholder.classList.add("placeholder");
//   placeholder.style.height = `${draggedTask.offsetHeight}px`;
//   return placeholder;
// }

// function movePlaceholder(event) {
//   if (!event.dataTransfer.types.includes("task")) {
//     return;
//   }
//   event.preventDefault();
//   // Must exist because the ID is added for all drag events with a "task" data entry
//   const draggedTask = document.getElementById("dragged-task");
//   const column = event.currentTarget;
//   const tasks = column.children[1];
//   const existingPlaceholder = column.querySelector(".placeholder");
// if (existingPlaceholder) {
//   const placeholderRect = existingPlaceholder.getBoundingClientRect();
//   if (
//     placeholderRect.top <= event.clientY &&
//     placeholderRect.bottom >= event.clientY
//   ) {
//     return;
//   }
// }
// for (const task of tasks.children) {
//   if (task.getBoundingClientRect().bottom >= event.clientY) {
//     if (task === existingPlaceholder) return;
//     existingPlaceholder?.remove();
//     if (task === draggedTask || task.previousElementSibling === draggedTask)
//       return;
//     tasks.insertBefore(
//       existingPlaceholder ?? makePlaceholder(draggedTask),
//       task,
//     );
//     return;
//   }
// }
//   existingPlaceholder?.remove();
//   if (tasks.lastElementChild === draggedTask) return;
//   tasks.append(existingPlaceholder ?? makePlaceholder(draggedTask));
// }
