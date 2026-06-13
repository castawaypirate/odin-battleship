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
    // this.searchState = {};
    this.searchState = null;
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

  plotFiringCoordinates() {
    // if there are no discovered targets pick random
    if (this.currentTargets.size === 0) {
      let row;
      let col;
      do {
        row = Math.floor(Math.random() * 10);
        col = Math.floor(Math.random() * 10);
      } while (this.previousAttacks.has(`${row},${col}`));
      return `${row},${col}`;
    } else {
      // coordinates of last hit
      let lastHitArr;
      // find last attack
      const lastAttack = [...this.previousAttacks].at(-1);
      console.log("last hit at: ", lastAttack);
      console.log("was a hit: ", this.currentTargets.has(lastAttack));
      console.log("first we check horizontal");
      // if there are discovered targets check search state
      // start checking horizontally
      if (this.searchState === "h") {
        console.log("checking right");
        // check if last attack was a hit
        if (this.currentTargets.has(lastAttack)) {
          lastHitArr = lastAttack.split(",").map((str) => parseInt(str, 10));
          // check if out of bounds on the right and if we haven't already hit on the right of the last hit
          if (
            lastHitArr[1] + 1 <= 9 &&
            !this.previousAttacks.has(`${lastHitArr[0]},${lastHitArr[1] + 1}`)
          ) {
            return `${lastHitArr[0]},${lastHitArr[1] + 1}`;
          }

          console.log("we have hit on the right or out of bounds");
        }
        console.log("checking left");
        // we have check right now we check left
        // each time go and find the most left target we hit
        let min = lastAttack.split(",")[1];
        for (const attack of [...this.currentTargets].reverse()) {
          if (attack.split(",")[1] <= min) {
            lastHitArr = attack.split(",");
            min = lastHitArr[1];
          }
        }
        // check if out of bounds on the left and if we haven't already hit on the left of last hit
        lastHitArr = lastHitArr.map((str) => parseInt(str, 10));
        if (
          lastHitArr[1] - 1 >= 0 &&
          !this.previousAttacks.has(`${lastHitArr[0]},${lastHitArr[1] - 1}`)
        ) {
          return `${lastHitArr[0]},${lastHitArr[1] - 1}`;
        }
        console.log("we have hit on the left or out of bounds");
        console.log("switching to vertical");
        this.searchState = "v";
      }
      console.log("checking vertical");
      if (this.searchState === "v") {
        console.log("checking up");
        // check if last attack was a hit
        if (this.currentTargets.has(lastAttack)) {
          lastHitArr = lastAttack.split(",").map((str) => parseInt(str, 10));
          // check if out of bounds upwards and if we haven't already hit above of the last hit
          if (
            lastHitArr[0] - 1 >= 0 &&
            !this.previousAttacks.has(`${lastHitArr[0] - 1},${lastHitArr[1]}`)
          ) {
            return `${lastHitArr[0] - 1},${lastHitArr[1]}`;
          }

          console.log("we have hit above or out of bounds");
        }
        console.log("now we go down");
        // we have check above now we check below
        // each time go and find the most left target we hit
        let min = lastAttack.split(",")[1];
        for (const attack of [...this.currentTargets].reverse()) {
          if (attack.split(",")[1] <= min) {
            lastHitArr = attack.split(",");
            min = lastHitArr[1];
          }
        }
        // check if out of bounds on the left and if we haven't already hit on the left of last hit
        lastHitArr = lastHitArr.map((str) => parseInt(str, 10));
        if (
          lastHitArr[1] - 1 >= 0 &&
          !this.previousAttacks.has(`${lastHitArr[0]},${lastHitArr[1] - 1}`)
        ) {
          return `${lastHitArr[0]},${lastHitArr[1] - 1}`;
        }
        console.log("we have hit on the left or out of bounds");
        this.searchState = "v";
        //     // if last attack on the right was a miss go to current targets and find at the same row the cell which is further left
        //     else {
        //       // take the col of the last attack as min and search backwards
        //       right = false;
        //     }
        //     console.log("prev: ", prev);
        //     let nextAttack = this.checkHorizontal(prev, right);
        //     if (nextAttack) {
        //       return nextAttack;
        //     }
        //
        //     lastHit = [...this.currentTargets].at(-1);
        //     this.searchState = "v";
        //   }
        //
        //   if (this.searchState === "v") {
        //     let lastAttack;
        //     // start from the last current target and go up if first time checking vertical
        //     if (lastHit) {
        //       lastAttack = lastHit;
        //     }
        //
        //     // else continue normally by checking last previous attack
        //     else {
        //       lastAttack = [...this.previousAttacks].at(-1);
        //     }
        //     // check up
        //     console.log("last hit at: ", lastAttack);
        //     console.log("was a hit: ", this.currentTargets.has(lastAttack));
        //     let prev;
        //     let up;
        //     // if last attack on the upper side was a hit continue upwards
        //     if (this.currentTargets.has(lastAttack) && !outOfBounds) {
        //       prev = lastAttack.split(",");
        //       up = true;
        //     }
        //     // if last attack on the upper side was a miss go to current targets and find at the same col the cell which is further down
        //     else {
        //       // take the col of the last attack as min and search backwards
        //       let max = lastAttack.split(",")[0];
        //       for (const attack of [...this.currentTargets].reverse()) {
        //         if (lastAttack.split(",")[1] >= max) {
        //           prev = attack.split(",");
        //         }
        //       }
        //       up = false;
        //     }
        //     console.log("prev: ", prev);
        //     let nextAttack = this.checkVertical(prev, up);
        //     if (nextAttack) {
        //       return nextAttack;
        //     }
      }
    }
  }

  // checkHorizontal(prev, right) {
  //   // check left
  //   return false;
  // }

  // checkVertical(prev, up) {
  //   const prevNum = prev.map((str) => parseInt(str, 10));
  //   // check top
  //   if (prevNum[0] - 1 >= 0 && up) {
  //     if (!this.previousAttacks.has(`${prevNum[0] - 1},${prevNum[1]}`)) {
  //       return `${prevNum[0] - 1},${prevNum[1]}`;
  //     }
  //   }
  //   // check down
  //   if (prevNum[0] + 1 <= 9) {
  //     if (!this.previousAttacks.has(`${prevNum[0] + 1},${prevNum[1]}`)) {
  //       return `${prevNum[0] + 1},${prevNum[1]}`;
  //     }
  //   }
  //   return false;
  // }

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
        // remove ship from current targets once is sunk
        for (let i = 0; i < ship.ship.length; i++) {
          // horizontal
          if (ship.alignment === "h") {
            this.currentTargets.delete(`${ship.start[0]},${ship.start[1] + i}`);
          }
          // vertical
          if (ship.alignment === "v") {
            this.currentTargets.delete(`${ship.start[0] + i},${ship.start[1]}`);
          }
        }
      } else {
        // if target is found start searching horizontally
        if (this.currentTargets.size === 0) {
          // this.searchState = { h: true };
          this.searchState = "h";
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
