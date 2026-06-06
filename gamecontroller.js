import Player from "./player.js";
import { ShipType } from "./ship-type.js";

export default class GameController {
  constructor() {
    this.players = [];
    this.current = null;
  }

  newGame(playerOneType, playerTwoType) {
    let playerOne = new Player(playerOneType);
    let playerTwo = new Player(playerTwoType);

    // playerOne.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    // playerTwo.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

    this.players.push(playerOne);
    this.players.push(playerTwo);
    this.current = playerOne;
  }

  nextPlayerTurn(coordinateX, coordinateY) {
    this.current = this.players.unshift();

    let attack = this.current.declareAttack(coordinateX, coordinateY);

    this.players.push(this.current);

    return {
      targetGrid: this.current.gameboard.targetGrid,
      oceanGrid: this.current.gameboard.oceanGrid,
      attack,
    };
  }

  getCurrentGameBoard() {
    return this.current.gameboard;
  }

  placeShipOnOceanGrid(type, length, alignment, start) {
    this.current.gameboard.place(type, length, alignment, start);
    // this.current.gameboard.printGrid(this.current.gameboard.oceanGrid);
  }

  removeShipFromOceanGrid(type) {
    this.current.gameboard.remove(type);
    // this.current.gameboard.printGrid(this.current.gameboard.oceanGrid);
  }

  getPlacedShipIndex(type) {
    return this.current.gameboard.placedShipIndex(type);
  }
}
