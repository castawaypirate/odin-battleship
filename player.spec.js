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

  it("returns strictly false if the player has floating ships", () => {
    player.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    expect(player.isDefeated()).toBe(false);
  });

  it("returns strictly true if the player is defeated", () => {
    player.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

    // Opponent sinks the player's only ship
    opponent.declareAttack(player, 0, 0);
    opponent.declareAttack(player, 0, 1);

    expect(player.isDefeated()).toBe(true);
  });

  it("declareAttack returns strictly false on a miss", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

    const result = player.declareAttack(opponent, 5, 5);

    // No .toBeFalsy(). It MUST be the boolean false.
    expect(result).toBe(false);
  });

  it("declareAttack returns strictly true on a hit that does not sink", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

    const result = player.declareAttack(opponent, 0, 0);

    // No .toBeTruthy(). It MUST be the boolean true.
    expect(result).toBe(true);
  });

  it("declareAttack returns strictly the exact string name when a ship is sunk", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    player.declareAttack(opponent, 0, 0); // Hit 1

    const result = player.declareAttack(opponent, 0, 1); // Hit 2 (Sinks)

    expect(result).toBe("Destroyer");
  });

  it("throws the exact 'Out of bounds' error if attack is off grid", () => {
    // Note: When testing for thrown errors in Jest, you must wrap the
    // function call in an anonymous function () => { ... }
    expect(() => {
      // Trying to attack outside the 10x10 grid
      player.declareAttack(opponent, 15, 15);
    }).toThrow("Out of bounds");
  });

  it("correctly maps a ship type enum value strictly to its string name", () => {
    const shipName = player.getShipTypeName(ShipType.Submarine);
    expect(shipName).toBe("Submarine");
  });
});
