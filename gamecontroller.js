import AIPlayer from "./ai-player.js";
import Player from "./player.js";
import { PlayerType } from "./player-type.js";
// import { ShipType } from "./ship-type.js";

export default class GameController {
  constructor() {
    this.players = [];
    this.current = null;
  }

  async newGameAI(commanderOne) {
    this.players = [];
    let playerOne = new Player(commanderOne.type, commanderOne.name);
    let playerTwo = new AIPlayer(PlayerType.Computer, "AI");
    await playerTwo.setupBoard();

    // playerOne.gameboard.place(ShipType.Carrier, 5, "h", [0, 0]);
    // playerOne.gameboard.place(ShipType.Battleship, 4, "h", [1, 0]);
    // playerOne.gameboard.place(ShipType.Cruiser, 3, "v", [3, 2]);
    // playerOne.gameboard.place(ShipType.Submarine, 3, "v", [0, 5]);
    // playerOne.gameboard.place(ShipType.Destroyer, 2, "h", [3, 3]);
    // playerTwo.declareAttack(playerOne, 0, 0);
    // playerTwo.declareAttack(playerOne, 1, 0);
    // playerTwo.declareAttack(playerOne, 3, 2);
    // playerTwo.declareAttack(playerOne, 2, 5);
    // playerTwo.declareAttack(playerOne, 2, 3);

    this.players.push(playerTwo);
    this.current = playerOne;
  }

  newGame(commanderOne, commanderTwo) {
    this.players = [];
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
    // playerOne.declareAttack(playerTwo, 0, 0);
    // playerOne.declareAttack(playerTwo, 0, 2);
    // playerOne.declareAttack(playerTwo, 0, 3);
    // playerOne.declareAttack(playerTwo, 0, 4);
    // playerOne.declareAttack(playerTwo, 1, 0);
    // playerOne.declareAttack(playerTwo, 1, 1);
    // playerOne.declareAttack(playerTwo, 1, 2);
    // playerOne.declareAttack(playerTwo, 1, 3);
    // playerOne.declareAttack(playerTwo, 2, 0);
    // playerOne.declareAttack(playerTwo, 2, 1);
    // playerOne.declareAttack(playerTwo, 2, 2);
    // playerOne.declareAttack(playerTwo, 0, 8);
    // playerOne.declareAttack(playerTwo, 1, 8);
    // playerOne.declareAttack(playerTwo, 2, 8);
    //
    // playerTwo.declareAttack(playerOne, 0, 0);
    // playerTwo.declareAttack(playerOne, 9, 0);
    // playerTwo.declareAttack(playerOne, 0, 1);
    // playerTwo.declareAttack(playerOne, 0, 2);
    // playerTwo.declareAttack(playerOne, 0, 3);
    // playerTwo.declareAttack(playerOne, 0, 4);
    // playerTwo.declareAttack(playerOne, 1, 0);
    // playerTwo.declareAttack(playerOne, 1, 1);
    // playerTwo.declareAttack(playerOne, 1, 2);
    // playerTwo.declareAttack(playerOne, 1, 3);
    // playerTwo.declareAttack(playerOne, 2, 0);
    // playerTwo.declareAttack(playerOne, 2, 1);
    // playerTwo.declareAttack(playerOne, 2, 2);
    // playerTwo.declareAttack(playerOne, 0, 5);
    // playerTwo.declareAttack(playerOne, 1, 5);
    // playerTwo.declareAttack(playerOne, 2, 5);

    this.players.push(playerTwo);
    this.current = playerOne;
  }

  getNextPlayer() {
    let toBeCurrent = this.players.pop();
    this.players.push(this.current);
    this.current = toBeCurrent;
    return this.current;
  }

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
  }

  removeShipFromOceanGrid(type) {
    this.current.gameboard.remove(type);
  }

  getPlacedShipByType(type) {
    return this.current.gameboard.getPlacedShipByType(type);
  }

  aiTurn(ai, opponent) {
    let firingCoor = ai.plotFiringCoordinates().split(",");
    let attackResult = ai.declareAttack(
      opponent,
      parseInt(firingCoor[0], 10),
      parseInt(firingCoor[1], 10),
    );

    return { attackResult: attackResult, firingCoor: firingCoor };
  }

  isGameOver() {
    if (this.players[0].isDefeated()) {
      return { winner: this.current, loser: this.players[0] };
    }
    return false;
  }

  isGameOverAI() {
    if (this.current.isDefeated()) {
      return { winner: this.players[0], loser: this.current };
    }
    return false;
  }
}
