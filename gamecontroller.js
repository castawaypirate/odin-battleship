import Player from "./player.js";
import { ShipType } from "./ship-type.js";

export default class GameController {
  constructor() {
    this.players = [];
    this.current = null;
  }

  newGame(commanderOne, commanderTwo) {
    let playerOne = new Player(commanderOne.type, commanderOne.name);
    let playerTwo = new Player(commanderTwo.type, commanderTwo.name);

    // playerOne.gameboard.place(ShipType.Carrier, 5, "h", [0, 0]);
    // playerOne.gameboard.place(ShipType.Battleship, 4, "h", [1, 0]);
    // playerOne.gameboard.place(ShipType.Cruiser, 3, "h", [2, 0]);
    // playerOne.gameboard.place(ShipType.Submarine, 3, "v", [0, 5]);
    // playerOne.gameboard.place(ShipType.Destroyer, 2, "h", [2, 3]);
    //
    // playerTwo.gameboard.place(ShipType.Carrier, 5, "h", [0, 0]);
    // playerTwo.gameboard.place(ShipType.Battleship, 4, "h", [1, 0]);
    // playerTwo.gameboard.place(ShipType.Cruiser, 3, "h", [2, 0]);
    // playerTwo.gameboard.place(ShipType.Submarine, 3, "v", [0, 8]);
    // playerTwo.gameboard.place(ShipType.Destroyer, 2, "h", [2, 3]);
    //
    // playerOne.declareAttack(playerTwo, 0, 1);
    // playerOne.declareAttack(playerTwo, 8, 1);
    //
    // playerTwo.declareAttack(playerOne, 0, 0);
    // playerTwo.declareAttack(playerOne, 9, 0);
    //
    // let hit = playerOne.gameboard.receiveAttack(0, 0);
    // if (hit) {
    //   playerTwo.gameboard.targetGrid[0][0] = 6;
    // }
    // let miss = playerOne.gameboard.receiveAttack(9, 0);
    // if (!miss) {
    //   playerTwo.gameboard.targetGrid[9][0] = 7;
    // }

    // hit = playerTwo.gameboard.receiveAttack(0, 1);
    // if (hit) {
    //   playerOne.gameboard.targetGrid[0][0] = 6;
    // }
    // miss = playerTwo.gameboard.receiveAttack(8, 1);
    // if (!miss) {
    //   playerOne.gameboard.targetGrid[9][0] = 7;
    // }

    // this.players.push(playerOne);
    this.players.push(playerTwo);
    this.current = playerOne;
  }

  getNextPlayer() {
    let toBeCurrent = this.players.pop();
    this.players.push(this.current);
    this.current = toBeCurrent;
    return this.current;
  }

  // nextPlayerTurn(coordinateX, coordinateY) {
  //   // this.current = this.players.unshift();
  //
  //   let attack = this.current.declareAttack(coordinateX, coordinateY);
  //
  //   this.players.push(this.current);
  //
  //   return {
  //     targetGrid: this.current.gameboard.targetGrid,
  //     oceanGrid: this.current.gameboard.oceanGrid,
  //     attack,
  //   };
  // }

  getCurrentPlayer() {
    return this.current;
  }

  getCurrentGameBoard() {
    return this.current.gameboard;
  }

  currentPlayerDeclaresAttack(coordinateX, coordinateY) {
    return this.current.declareAttack(
      this.players[0],
      coordinateX,
      coordinateY,
    );
  }

  placeShipOnOceanGrid(type, length, alignment, start) {
    this.current.gameboard.place(type, length, alignment, start);
    // this.current.gameboard.printGrid(this.current.gameboard.oceanGrid);
  }

  removeShipFromOceanGrid(type) {
    this.current.gameboard.remove(type);
    // this.current.gameboard.printGrid(this.current.gameboard.oceanGrid);
  }

  getPlacedShipByType(type) {
    return this.current.gameboard.getPlacedShipByType(type);
  }
}
