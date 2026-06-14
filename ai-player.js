import Player from "./player.js";
import { ShipType } from "./ship-type.js";

export default class AIPlayer extends Player {
  constructor(type, name) {
    super(type, name);
    this.previousAttacks = new Set();
    this.currentTargets = new Set();
    this.shipsData = null;
    this.searchState = null;
    this.availableMoves = new Set();
    for (let i = 0; i <= 9; i++) {
      for (let j = 0; j <= 9; j++) {
        this.availableMoves.add(`${i},${j}`);
      }
    }
    // this.shipJustSunk = false;
    let _shipJustSunk = false;
    Object.defineProperty(this, "shipJustSunk", {
      get() {
        return _shipJustSunk;
      },
      set(value) {
        // This will print the exact file and line number that is changing the value!
        console.trace(`🚨 shipJustSunk is being changed to: ${value}`);
        _shipJustSunk = value;
      },
    });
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
    if (this.previousAttacks.size >= 100) {
      return;
    }
    // if there are no discovered targets pick random
    if (this.currentTargets.size === 0) {
      let randomIndex;
      do {
        randomIndex = Math.floor(Math.random() * this.availableMoves.size);
      } while (this.previousAttacks.has([...this.availableMoves][randomIndex]));
      return [...this.availableMoves][randomIndex];
    } else {
      // array of coordinates of last hit
      let lastHitArr = [...this.currentTargets].at(-1).split(",");
      // find last attack
      let lastAttack = [...this.previousAttacks].at(-1);
      // if ship just sunk reset last attack to last hit so the algorithm starts
      // checking from the start
      if (this.shipJustSunk) {
        lastAttack = [...this.currentTargets].at(-1);
        this.shipJustSunk = false;
      }
      // console.log("last hit at: ", lastAttack);
      // console.log("was a hit: ", this.currentTargets.has(lastAttack));
      // console.log("first we check horizontal");
      // if there are discovered targets check search state
      // start checking horizontally
      if (this.searchState === "h") {
        // console.log("checking right");
        // check if last attack was a hit and keep checking right again first
        if (this.currentTargets.has(lastAttack)) {
          lastHitArr = lastAttack.split(",").map((str) => parseInt(str, 10)); // split and parse to integers lastAttack (e.g. "4,2" => [4, 2])
          // check if out of bounds on the right and if we haven't already hit on the right of the last hit
          if (
            lastHitArr[1] + 1 <= 9 &&
            !this.previousAttacks.has(`${lastHitArr[0]},${lastHitArr[1] + 1}`)
          ) {
            return `${lastHitArr[0]},${lastHitArr[1] + 1}`;
          }
          // console.log("we have already hit on the right or out of bounds");
        }
        // console.log("checking left");
        // we have check right and now we check left
        // each time go and find the most left target we hit
        let min = lastAttack.split(",")[1];
        for (const attack of [...this.currentTargets].reverse()) {
          if (attack.split(",")[1] <= min) {
            // lastHitArr here contains strings and not integers but comparison is still valid
            lastHitArr = attack.split(",");
            min = lastHitArr[1];
          }
        }
        lastHitArr = lastHitArr.map((str) => parseInt(str, 10)); // parse to integers because lastHitArr contains strings at this point (e.g. ["4", "2"] => [4, 2])
        // check if out of bounds on the left and if we haven't already hit on the left of the last hit
        if (
          lastHitArr[1] - 1 >= 0 &&
          !this.previousAttacks.has(`${lastHitArr[0]},${lastHitArr[1] - 1}`)
        ) {
          return `${lastHitArr[0]},${lastHitArr[1] - 1}`;
        }
        // console.log("we have already hit on the left or out of bounds");
        // console.log("switching to vertical");
        this.searchState = "v";
        // reset last attack to last hit because if the last attack was a miss, vertical checks will
        // start checking below without going above first - we do this only once when switching from
        // horizontal to vertical
        lastAttack = [...this.currentTargets].at(-1);
      }
      // console.log("checking vertical");
      if (this.searchState === "v") {
        // check if last attack was a hit and keep checking above again first
        if (this.currentTargets.has(lastAttack)) {
          lastHitArr = lastAttack.split(",").map((str) => parseInt(str, 10)); // split and parse to integers lastAttack (e.g. "4,2" => [4, 2])
          // check if out of bounds upwards and if we haven't already hit above of the last hit
          if (
            lastHitArr[0] - 1 >= 0 &&
            !this.previousAttacks.has(`${lastHitArr[0] - 1},${lastHitArr[1]}`)
          ) {
            return `${lastHitArr[0] - 1},${lastHitArr[1]}`;
          }
          // console.log("we have already hit above or out of bounds");
        }
        // console.log("now we go down");
        // we have check above and now we check below
        // each time go and find the lowest target we hit
        let max = lastAttack.split(",")[0];
        for (const attack of [...this.currentTargets].reverse()) {
          if (attack.split(",")[0] > max) {
            // lastHitArr here contains strings and not integers but comparison is still valid
            lastHitArr = attack.split(",");
            max = lastHitArr[0];
          }
        }
        // check if out of bounds on below and if we haven't already hit below of the last hit
        lastHitArr = lastHitArr.map((str) => parseInt(str, 10)); // parse to integers because lastHitArr contains strings at this point (e.g. ["4", "2"] => [4, 2])

        if (
          lastHitArr[0] + 1 <= 9 &&
          !this.previousAttacks.has(`${lastHitArr[0] + 1},${lastHitArr[1]}`)
        ) {
          return `${lastHitArr[0] + 1},${lastHitArr[1]}`;
        }
        // console.log("we have already hit below or out of bounds");

        // I think, if there are two ships next to each other and we sink one, coordinates of the other is still on the currentTargets
        // and because searchState don't reset to h here we will start checking vertically. If the ship is not vertical we need to
        // recall the function to go horizontal
        // this.searchState = "h";
        // this.plotFiringCoordinates();
      }
    }
  }

  declareAttack(opponent, coordinateX, coordinateY) {
    let attackResult = super.declareAttack(opponent, coordinateX, coordinateY);
    this.previousAttacks.add(`${coordinateX},${coordinateY}`);
    this.availableMoves.delete(`${coordinateX},${coordinateY}`);
    if (attackResult) {
      // opponent ship was sunk, so we add the coordinates to previousAttacks but we delete the ship's coordinates from currentTargets
      if (typeof attackResult === "string") {
        this.currentTargets.add(`${coordinateX},${coordinateY}`);
        let ship = opponent.gameboard.getPlacedShipByType(
          ShipType[attackResult],
        );

        this.shipJustSunk = true;

        // if a ship is sunk and removed from currentTargets reset search state
        this.searchState = "h";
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
