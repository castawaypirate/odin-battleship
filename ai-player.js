import GameBoard from "./gameboard.js";
import Player from "./player.js";
import { ShipType } from "./ship-type.js";

export default class AIPlayer extends Player {
  constructor(type, name) {
    super(type, name);
    this.previousAttacks = new Set();
    // this.previousAttack = {};
    this.currentTargets = new Set();
    this.shipsData = null;
    this.searchState = {};
  }

  async setupBoard() {
    const response = await fetch("./ships.json");
    this.shipsData = await response.json();
    for (let ship of this.shipsData) {
      let coordinates = null;
      do {
        coordinates = this.chooseCoordinates(ship.length);
      } while (this.overlaps(coordinates, ship.length));
      this.gameboard.place(ship.type, ship.length, coordinates.alignment, [
        coordinates.row,
        coordinates.col,
      ]);
    }
  }

  isValidPlacement(row, col, length, alignment) {
    if (alignment === "v") {
      for (let i = 0; i < length; i++) {
        if (row + i > 9) {
          return false;
        }
      }
    } else {
      for (let i = 0; i < length; i++) {
        if (col + i > 9) {
          return false;
        }
      }
    }
    return true;
  }

  chooseCoordinates(length) {
    let row;
    let col;
    let alignment;
    do {
      row = Math.floor(Math.random() * 10);
      col = Math.floor(Math.random() * 10);
      alignment = Math.random() < 0.5 ? "h" : "v";
    } while (!this.isValidPlacement(row, col, length, alignment));
    return { row: row, col: col, alignment: alignment };
  }

  overlaps(coordinates, length) {
    if (coordinates.alignment === "v") {
      let x = coordinates.row;
      let y = coordinates.col;
      for (let i = 0; i < length; i++) {
        let row = x + i;
        if (this.gameboard.oceanGrid[row][y] !== 0) {
          return true;
        }
      }
    } else {
      let x = coordinates.row;
      let y = coordinates.col;
      for (let i = 0; i < length; i++) {
        let col = y + i;
        if (this.gameboard.oceanGrid[x][col] !== 0) {
          return true;
        }
      }
    }
    return false;
  }

  plotFiringCoordinates(opponent) {
    // if there are no discovered targets pick random
    if (this.currentTargets.size === 0) {
      let row;
      let col;
      do {
        row = Math.floor(Math.random() * 10);
        col = Math.floor(Math.random() * 10);
      } while (this.previousAttacks.has(`${row},${col}`));
      // this.declareAttack(opponent, row, col);
      return `${row},${col}`;
    } else {
      // const [key, value] = Object.entries(this.previousAttack)[0];
      const [searchKey, seachValue] = Object.entries(this.searchState)[0];
      // if there are discovered targets check search state
      if (searchKey === "h") {
        // check left right
        const lastAttack = [...this.previousAttacks].at(-1);
        console.log("last hit at: ", lastAttack);
        console.log("was a hit: ", this.currentTargets.has(lastAttack));
        let prev = lastAttack.split(",");
        let nextAttack = this.checkHorizontal(prev);
        if (nextAttack) {
          return nextAttack;
        }
        // this.searchState = "v";
      }
      // if (this.searchState === "v") {
      //   let prev = key.split(",");
      //   let nextAttack = this.checkVertical(prev);
      //   if (nextAttack) {
      //     return nextAttack;
      //   }
      // }
    }
  }

  checkHorizontal(prev) {
    const prevNum = prev.map((str) => parseInt(str, 10));
    // check right
    if (prevNum[1] + 1 <= 9) {
      if (!this.previousAttacks.has(`${prevNum[0]},${prevNum[1] + 1}`)) {
        return `${prevNum[0]},${prevNum[1] + 1}`;
      }
    }
    // check left
    if (prevNum[1] - 1 >= 0) {
      if (!this.previousAttacks.has(`${prevNum[0]},${prevNum[1] - 1}`)) {
        return `${prevNum[0]},${prevNum[1] - 1}`;
      }
    }
    return false;
  }

  checkVertical(prev) {
    const prevNum = prev.map((str) => parseInt(str, 10));
    // check top
    if (prevNum[0] + 1 <= 9) {
      if (!this.previousAttacks.has(`${prevNum[0] + 1},${prevNum[1]}`)) {
        return `${prevNum[0] + 1},${prevNum[1]}`;
      }
    }
    // check down
    if (prevNum[0] - 1 >= 0) {
      if (!this.previousAttacks.has(`${prevNum[0] + 1},${prevNum[1]}`)) {
        return `${prevNum[0] + 1},${prevNum[1]}`;
      }
    }
    return false;
  }

  declareAttack(opponent, coordinateX, coordinateY) {
    let attackResult = super.declareAttack(opponent, coordinateX, coordinateY);
    this.previousAttacks.add(`${coordinateX},${coordinateY}`);
    // this.previousAttack = {};
    // this.previousAttack[`${coordinateX},${coordinateY}`] = attackResult;
    if (attackResult) {
      // opponent ship was sunk, so we add the coordinates to previousAttacks but we delete the ship's coordinates from currentTargets
      if (typeof attackResult === "string") {
        this.currentTargets.add(`${coordinateX},${coordinateY}`);
        let ship = opponent.gameboard.getPlacedShipByType(
          ShipType[attackResult],
        );
        // remove ship from currect targets once is sunk
        for (let i = 0; i < ship.ship.length; i++) {
          // horizntal: todo
          // if (ship.alignment === "h") {
          //   this.currentTargets.delete(`${ship.start[0]},${ship.start[0] + i}`);
          // }
          // vertical: todo
        }
      } else {
        // if target is found start searching horizontally
        if (this.currentTargets.size === 0) {
          this.searchState = { h: true };
        }
        this.currentTargets.add(`${coordinateX},${coordinateY}`);
      }
    }
  }

  getShipLengthByShipType(shipType) {
    for (let ship of this.shipsData) {
      if (ship.type === shipType) {
        return ship.length;
      }
    }
  }
}
