import GameBoard from "./gameboard.js";
import { ShipType } from "./ship-type.js";

export default class Player {
  constructor(type, name) {
    this.type = type;
    this.name = name;
    this.gameboard = new GameBoard();
  }

  declareAttack(opponent, coordinateX, coordinateY) {
    let response = opponent.gameboard.receiveAttack(coordinateX, coordinateY);
    if (response) {
      this.gameboard.targetGrid[coordinateX][coordinateY] = 6;
      if (typeof response === "number") {
        let sunk = this.getShipTypeName(response);
        if (sunk) {
          return sunk;
        }
      }
    } else {
      this.gameboard.targetGrid[coordinateX][coordinateY] = 7;
    }
    return response;
  }

  isDefeated() {
    return this.gameboard.allShipsAreSunk();
  }

  getShipTypeName(shipType) {
    let keys = Object.keys(ShipType).reduce(function (acc, key) {
      return ((acc[ShipType[key]] = key), acc);
    }, {});
    return keys[shipType];
  }
}
