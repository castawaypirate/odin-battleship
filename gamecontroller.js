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

    playerOne.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    playerTwo.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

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

  currentGameBoard() {
    return {
      targetGrid: this.current.gameboard.targetGrid,
      oceanGrid: this.current.gameboard.oceanGrid,
    };
  }
}
