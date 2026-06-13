import GameBoard from "./gameboard.js";
import Ship from "./ship.js";
import { ShipType } from "./ship-type.js";
import Player from "./player.js";
import AIPlayer from "./ai-player.js";
import { PlayerType } from "./player-type.js";

describe("Player", () => {
  let aiPlayer;
  let opponent;

  beforeEach(() => {
    aiPlayer = new AIPlayer(PlayerType.Computer, "ai player");
    opponent = new Player(PlayerType.Real, "opponent");
  });

  it("ai hits placed ship", () => {
    opponent.gameboard.place(ShipType.Submarine, 3, "v", [0, 0]);
    aiPlayer.declareAttack(opponent, 0, 0);

    console.log("---------------------------------------------");
    let att = aiPlayer.plotFiringCoordinates().split(",");
    console.log("plot attack :", att);
    aiPlayer.declareAttack(opponent, att[0], att[1]);

    console.log("---------------------------------------------");
    att = aiPlayer.plotFiringCoordinates().split(",");
    console.log("plot attack :", att);
    aiPlayer.declareAttack(opponent, att[0], att[1]);

    console.log("---------------------------------------------");
    att = aiPlayer.plotFiringCoordinates().split(",");
    console.log("plot attack :", att);
    aiPlayer.declareAttack(opponent, att[0], att[1]);

    console.log("---------------------------------------------");
    att = aiPlayer.plotFiringCoordinates().split(",");
    console.log("plot attack :", att);
    console.log(aiPlayer.currentTargets);
  });

  // it("ai hits horizontally placed ship at the edge of the grid", () => {
  //   opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
  //   aiPlayer.declareAttack(opponent, 0, 0);
  //   expect(aiPlayer.gameboard.targetGrid[1][0]).toBe(7);
  // });

  // it("ai hits vertically placed ship at the edge of the grid", () => {
  //   opponent.gameboard.place(ShipType.Destroyer, 2, "v", [9, 9]);
  //   aiPlayer.declareAttack(opponent, 0, 0);
  //   expect(aiPlayer.gameboard.targetGrid[1][0]).toBe(7);
  // });
});
