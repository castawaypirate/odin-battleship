import Player from "./player.js";
import AIPlayer from "./ai-player.js";
import { PlayerType } from "./player-type.js";
import { ShipType } from "./ship-type.js";

function letAIFinishTargetMode(ai, opponent) {
  let shotsFired = 0;
  while (ai.currentTargets.size > 0 && shotsFired < 100) {
    const coords = ai.plotFiringCoordinates().split(",");
    ai.declareAttack(
      opponent,
      parseInt(coords[0], 10),
      parseInt(coords[1], 10),
    );
    shotsFired++;
  }
  return shotsFired;
}

global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () =>
      Promise.resolve([
        { type: ShipType.Carrier, length: 5 },
        { type: ShipType.Battleship, length: 4 },
        { type: ShipType.Cruiser, length: 3 },
        { type: ShipType.Submarine, length: 3 },
        { type: ShipType.Destroyer, length: 2 },
      ]),
  }),
);

describe("AIPlayer", () => {
  let aiPlayer;
  let opponent;

  beforeEach(() => {
    aiPlayer = new AIPlayer(PlayerType.Computer, "AI");
    opponent = new Player(PlayerType.Real, "Human");
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("initializes properties correctly upon instantiation", () => {
    expect(aiPlayer.availableMoves.size).toBe(100);
    expect(aiPlayer.previousAttacks.size).toBe(0);
    expect(aiPlayer.currentTargets.size).toBe(0);
    expect(aiPlayer.shipJustSunk).toBe(false);
    expect(aiPlayer.searchState).toBeNull();
    expect(aiPlayer.shipsData).toBeNull();
  });

  it("fetches ship data and successfully places all ships without overlapping", async () => {
    await aiPlayer.setupBoard();

    expect(global.fetch).toHaveBeenCalledWith("./ships.json");
    expect(Object.keys(aiPlayer.gameboard.placedShips).length).toBe(5);
  });

  it("returns the correct ship length from fetched shipsData", async () => {
    await aiPlayer.setupBoard();
    expect(aiPlayer.getShipLengthByShipType(ShipType.Battleship)).toBe(4);
    expect(aiPlayer.getShipLengthByShipType(ShipType.Destroyer)).toBe(2);
  });

  it("returns true for strictly valid vertical and horizontal placements", () => {
    expect(aiPlayer.isValidPlacement(0, 0, 5, "h")).toBe(true);
    expect(aiPlayer.isValidPlacement(0, 0, 5, "v")).toBe(true);
    expect(aiPlayer.isValidPlacement(5, 5, 5, "h")).toBe(true);
    expect(aiPlayer.isValidPlacement(5, 5, 5, "v")).toBe(true);
  });

  it("returns false for out of bounds horizontal and vertical placements", () => {
    expect(aiPlayer.isValidPlacement(0, 6, 5, "h")).toBe(false);
    expect(aiPlayer.isValidPlacement(6, 0, 5, "v")).toBe(false);
  });

  it("returns false when overlaps checks an empty board", () => {
    expect(aiPlayer.overlaps({ row: 0, col: 0, alignment: "h" }, 5)).toBe(
      false,
    );
  });

  it("returns true when a proposed horizontal placement overlaps an existing ship", () => {
    aiPlayer.gameboard.place(ShipType.Destroyer, 2, "v", [0, 1]);
    expect(aiPlayer.overlaps({ row: 0, col: 0, alignment: "h" }, 5)).toBe(true);
  });

  it("returns true when a proposed vertical placement overlaps an existing ship", () => {
    aiPlayer.gameboard.place(ShipType.Destroyer, 2, "h", [1, 0]);
    expect(aiPlayer.overlaps({ row: 0, col: 0, alignment: "v" }, 5)).toBe(true);
  });

  it("chooses random coordinates strictly within valid boundaries", () => {
    const coords = aiPlayer.chooseCoordinates(5);

    expect(coords).toHaveProperty("row");
    expect(coords).toHaveProperty("col");
    expect(coords).toHaveProperty("alignment");
    expect(["h", "v"]).toContain(coords.alignment);

    // Mathematically prove the output is always a valid placement
    expect(
      aiPlayer.isValidPlacement(coords.row, coords.col, 5, coords.alignment),
    ).toBe(true);
  });

  it("never selects an already-attacked coordinate in Hunt Mode", () => {
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        if (x !== 9 || y !== 9) {
          aiPlayer.declareAttack(opponent, x, y);
        }
      }
    }

    const coords = aiPlayer.plotFiringCoordinates().split(",");

    expect(coords[0]).toBe("9");
    expect(coords[1]).toBe("9");
  });

  it("returns undefined safely when the board is completely full (100 shots)", () => {
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        aiPlayer.declareAttack(opponent, x, y);
      }
    }

    expect(aiPlayer.plotFiringCoordinates()).toBeUndefined();
  });

  it("follows the Right -> Left -> Up -> Down sequence", () => {
    opponent.gameboard.place(ShipType.Submarine, 3, "v", [5, 5]);
    aiPlayer.declareAttack(opponent, 5, 5);

    expect(aiPlayer.plotFiringCoordinates()).toBe("5,6");
    aiPlayer.declareAttack(opponent, 5, 6);

    expect(aiPlayer.plotFiringCoordinates()).toBe("5,4");
    aiPlayer.declareAttack(opponent, 5, 4);

    expect(aiPlayer.plotFiringCoordinates()).toBe("4,5");
    aiPlayer.declareAttack(opponent, 4, 5);

    expect(aiPlayer.plotFiringCoordinates()).toBe("6,5");
  });

  it("successfully navigates and sinks multiple adjacent ships without overlap exceptions", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [4, 4]);
    opponent.gameboard.place(ShipType.Submarine, 3, "v", [3, 3]);
    opponent.gameboard.place(ShipType.Cruiser, 3, "v", [5, 4]);
    opponent.gameboard.place(ShipType.Battleship, 4, "v", [5, 5]);
    opponent.gameboard.place(ShipType.Carrier, 5, "v", [3, 6]);

    aiPlayer.declareAttack(opponent, 5, 3);

    const shotsToClear = letAIFinishTargetMode(aiPlayer, opponent);

    expect(aiPlayer.currentTargets.size).toBe(0);
    expect(opponent.isDefeated()).toBe(true);
    expect(shotsToClear).toBeLessThan(30);
  });

  it("clears a 'T-Junction' intersecting cluster", () => {
    opponent.gameboard.place(ShipType.Battleship, 4, "h", [3, 4]);
    opponent.gameboard.place(ShipType.Submarine, 3, "v", [5, 5]);

    aiPlayer.declareAttack(opponent, 5, 4);

    const shotsToClear = letAIFinishTargetMode(aiPlayer, opponent);

    expect(aiPlayer.currentTargets.size).toBe(0);
    expect(shotsToClear).toBeLessThan(25);
  });

  it("clears parallel ships without alignment confusion", () => {
    opponent.gameboard.place(ShipType.Cruiser, 3, "v", [2, 2]);
    opponent.gameboard.place(ShipType.Submarine, 3, "v", [2, 3]);

    aiPlayer.declareAttack(opponent, 3, 2);

    const shotsToClear = letAIFinishTargetMode(aiPlayer, opponent);

    expect(aiPlayer.currentTargets.size).toBe(0);
    expect(shotsToClear).toBeLessThan(20);
  });

  it("clears a tight cluster squeezed into the absolute corner", () => {
    opponent.gameboard.place(ShipType.Submarine, 3, "h", [9, 6]);
    opponent.gameboard.place(ShipType.Destroyer, 2, "v", [8, 9]);
    opponent.gameboard.place(ShipType.Cruiser, 3, "v", [6, 8]);

    aiPlayer.declareAttack(opponent, 9, 9);

    const shotsToClear = letAIFinishTargetMode(aiPlayer, opponent);

    expect(aiPlayer.currentTargets.size).toBe(0);
    expect(shotsToClear).toBeLessThan(25);
  });

  it("never fires out of bounds on the top-left corner", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "v", [0, 0]);
    aiPlayer.declareAttack(opponent, 0, 0);
    letAIFinishTargetMode(aiPlayer, opponent);

    aiPlayer.previousAttacks.forEach((coord) => {
      const [x, y] = coord.split(",").map(Number);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
    });
  });

  it("never fires out of bounds on the top-right corner", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "h", [0, 8]);
    aiPlayer.declareAttack(opponent, 0, 9);
    letAIFinishTargetMode(aiPlayer, opponent);

    aiPlayer.previousAttacks.forEach((coord) => {
      const [x, y] = coord.split(",").map(Number);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(9);
    });
  });

  it("never fires out of bounds on the bottom-left corner", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "v", [8, 0]);
    aiPlayer.declareAttack(opponent, 9, 0);
    letAIFinishTargetMode(aiPlayer, opponent);

    aiPlayer.previousAttacks.forEach((coord) => {
      const [x, y] = coord.split(",").map(Number);
      expect(x).toBeLessThanOrEqual(9);
      expect(y).toBeGreaterThanOrEqual(0);
    });
  });

  it("never fires out of bounds on the bottom-right corner", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "v", [8, 9]);
    aiPlayer.declareAttack(opponent, 9, 9);
    letAIFinishTargetMode(aiPlayer, opponent);

    aiPlayer.previousAttacks.forEach((coord) => {
      const [x, y] = coord.split(",").map(Number);
      expect(x).toBeLessThanOrEqual(9);
      expect(y).toBeLessThanOrEqual(9);
    });
  });

  it("removes strictly ONLY the sunk ship's coordinates from currentTargets", () => {
    opponent.gameboard.place(ShipType.Destroyer, 2, "v", [0, 0]);

    aiPlayer.currentTargets.add("0,0");
    aiPlayer.currentTargets.add("1,0");
    aiPlayer.currentTargets.add("1,1");

    aiPlayer.declareAttack(opponent, 0, 0);
    aiPlayer.declareAttack(opponent, 1, 0);

    expect(aiPlayer.currentTargets.size).toBe(1);
    expect(aiPlayer.currentTargets.has("1,1")).toBe(true);
    expect(aiPlayer.currentTargets.has("0,0")).toBe(false);
    expect(aiPlayer.currentTargets.has("1,0")).toBe(false);
  });
});
