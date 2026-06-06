import GameBoard from "./gameboard.js";
import { ShipType } from "./ship-type.js";

export default class Player {
  constructor(type) {
    this.type = type;
    this.gameboard = new GameBoard();
    this.gameboard.initialize();
  }

  declareAttack(opponent, coordinateX, coordinateY) {
    let response = opponent.gameboard.receiveAttack(coordinateX, coordinateY);
    if (response) {
      this.gameboard.targetGrid[coordinateX][coordinateY] = 6;
      let sunk = this.getShipTypeTitle(response);
      if (sunk) {
        return sunk;
      }
    } else {
      this.gameboard.targetGrid[coordinateX][coordinateY] = 7;
    }
  }

  getShipTypeTitle(shipType) {
    let keys = Object.keys(ShipType).reduce(function (acc, key) {
      return ((acc[ShipType[key]] = key), acc);
    }, {});
    return keys[shipType];
  }
}
