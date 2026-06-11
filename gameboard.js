import Ship from "./ship.js";

export default class GameBoard {
  constructor() {
    this.oceanGrid = [];
    this.targetGrid = [];
    this.initialize();
    this.placedShips = {};
    this.sunkShips = [];
  }

  initialize() {
    for (let i = 0; i < 10; i++) {
      this.oceanGrid[i] = [];
      this.targetGrid[i] = [];
      for (let j = 0; j < 10; j++) {
        this.setCellValue(this.oceanGrid, i, j, 0);
        this.setCellValue(this.targetGrid, i, j, 0);
      }
    }
  }

  setCellValue(arr, row, col, value) {
    arr[row][col] = value;
  }

  place(shipType, length, alignment, start) {
    let ship = new Ship(shipType, length);

    if (alignment === "v") {
      let x = start[0];
      let y = start[1];
      for (let i = 0; i < length; i++) {
        let row = x + i;
        if (row < 0 || row > 9) {
          throw new Error("Out of bounds");
        }
        if (this.oceanGrid[row][y] !== 0) {
          throw new Error("Ships cannot overlap");
        }
        this.oceanGrid[row][y] = ship.type;
      }
    }

    if (alignment === "h") {
      let x = start[0];
      let y = start[1];
      for (let i = 0; i < length; i++) {
        let column = y + i;
        if (column < 0 || column > 9) {
          throw new Error("Out of bounds");
        }
        if (this.oceanGrid[x][column] !== 0) {
          throw new Error("Ships cannot overlap");
        }
        this.oceanGrid[x][column] = ship.type;
      }
    }
    this.placedShips[shipType] = {
      ship: ship,
      alignment: alignment,
      start: start,
    };

    // console.log(this.placedShips);
  }

  remove(shipType) {
    // remove(shipType, placedShipIndex) {
    for (let i = 0; i < this.oceanGrid.length; i++) {
      for (let j = 0; j < this.oceanGrid[i].length; j++) {
        if (this.oceanGrid[i][j] === shipType) {
          this.oceanGrid[i][j] = 0;
        }
      }
    }
    // this.placedShips.splice(placedShipIndex, 1);

    delete this.placedShips[shipType];
  }

  // placedShipIndex(shipType) {
  //   for (let i = 0; i < this.placedShips.length; i++) {
  //     if (this.placedShips[i].type === shipType) {
  //       return i;
  //     }
  //   }
  //   return -1;
  // }

  getPlacedShipByType(shipType) {
    // console.log(this.placedShips);
    return this.placedShips[shipType];
    // for (let ship of this.placedShips) {
    //   if (ship.type === shipType) {
    //     return ship;
    //   }
    // }
    // return null;
  }

  receiveAttack(coordinateX, coordinateY) {
    if (
      coordinateX < 0 ||
      coordinateX > 9 ||
      coordinateY < 0 ||
      coordinateY > 9
    ) {
      throw new Error("Out of bounds");
    }
    let target = this.getTargetOnBoard(coordinateX, coordinateY);
    if (target === 0) {
      // miss value
      this.oceanGrid[coordinateX][coordinateY] = 7;
      return false;
    } else {
      target.hit();

      // hit a ship value
      this.oceanGrid[coordinateX][coordinateY] = 6;

      if (target.isSunk()) {
        this.sunkShips.push(target);
        // ship is sunk
        return target.type;
      }
      return true;
    }
  }

  getTargetOnBoard(coordinateX, coordinateY) {
    if (this.oceanGrid[coordinateX][coordinateY] === 0) {
      return 0;
    } else if (
      this.oceanGrid[coordinateX][coordinateY] === 6 ||
      this.oceanGrid[coordinateX][coordinateY] === 7
    ) {
      throw new Error("Already hit");
    }
    return this.getPlacedShipByType(this.oceanGrid[coordinateX][coordinateY])
      .ship;
  }

  allShipsAreSunk() {
    if (Object.keys(this.placedShips).length === this.sunkShips.length) {
      return true;
    }
    return false;
  }

  printGrid(grid) {
    for (let i = 0; i < grid.length; i++) {
      let gridRow = grid[i];
      let row = "";

      for (let j = 0; j < gridRow.length; j++) {
        row += `${gridRow[j]} `;
      }
      console.log(row);
    }
  }
}
