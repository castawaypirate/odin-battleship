import GameBoard from "./gameboard.js";
import Ship from "./ship.js";
import { ShipType } from "./ship-type.js";
import Player from "./player.js";
import { PlayerType } from "./player-type.js";

describe("Player", () => {
  let player;
  let opponent;

  beforeEach(() => {
    player = new Player(PlayerType.Real, "player one");
    opponent = new Player(PlayerType.Real, "player two");
  });

  it("player gameboard array zeros when initialized", () => {
    let expected = [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ];

    expect(player.gameboard.oceanGrid.slice().sort()).toEqual(
      expected.slice().sort(),
    );
    expect(player.gameboard.targetGrid.slice().sort()).toEqual(
      expected.slice().sort(),
    );
  });

  it("player declares attack and misses", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    player.declareAttack(opponent, 1, 0);
    expect(player.gameboard.targetGrid[1][0]).toBe(7);
  });

  it("player declares attack and hits", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    player.declareAttack(opponent, 0, 0);
    expect(player.gameboard.targetGrid[0][0]).toBe(6);
  });

  it("player declares attack hits and sinks ship", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    player.declareAttack(opponent, 0, 0);
    expect(player.declareAttack(opponent, 0, 1)).toBe("Destroyer");
  });
});
