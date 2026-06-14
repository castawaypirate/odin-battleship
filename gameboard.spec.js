import GameBoard from "./gameboard.js";
import { ShipType } from "./ship-type.js";

describe("GameBoard", () => {
  let gameboard;

  beforeEach(() => {
    gameboard = new GameBoard();
  });

  it("gameboard array zeros when initialized", () => {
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

    expect(gameboard.oceanGrid.slice().sort()).toEqual(expected.slice().sort());
    expect(gameboard.targetGrid.slice().sort()).toEqual(
      expected.slice().sort(),
    );
  });

  it("place ship on ocean grid vertically", () => {
    gameboard.place(ShipType.Carrier, 5, "v", [0, 0]);
    const targetCells = [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ];

    targetCells.forEach(([row, col]) => {
      expect(gameboard.oceanGrid[row][col]).toBe(1);
    });
  });

  it("place ship on ocean grid horizontally", () => {
    gameboard.place(ShipType.Carrier, 5, "h", [0, 0]);
    const targetCells = [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ];

    targetCells.forEach(([row, col]) => {
      expect(gameboard.oceanGrid[row][col]).toBe(1);
    });
  });

  it("place ship on ocean grid vertically out of bounds", () => {
    expect(() => gameboard.place(ShipType.Carrier, 5, "v", [7, 0])).toThrow(
      "Out of bounds",
    );
  });

  it("place ship on ocean grid horizontally out of bounds", () => {
    expect(() => gameboard.place(ShipType.Carrier, 5, "h", [0, 7])).toThrow(
      "Out of bounds",
    );
  });

  it("place ship on ocean grid horizontally cannot overlap", () => {
    gameboard.place(ShipType.Carrier, 5, "h", [0, 0]);
    expect(() => gameboard.place(ShipType.Battleship, 4, "h", [0, 4])).toThrow(
      "Ships cannot overlap",
    );
  });

  it("place ship on ocean grid vertically cannot overlap", () => {
    gameboard.place(ShipType.Battleship, 4, "h", [0, 0]);
    expect(() => gameboard.place(ShipType.Battleship, 4, "v", [0, 2])).toThrow(
      "Ships cannot overlap",
    );
  });

  it("receive attack out of bounds", () => {
    expect(() => gameboard.receiveAttack(12, -1)).toThrow("Out of bounds");
  });

  it("receive attack out of bounds horizontally", () => {
    expect(() => gameboard.receiveAttack(11, 0)).toThrow("Out of bounds");
  });

  it("receive attack out of bounds horizontally", () => {
    expect(() => gameboard.receiveAttack(0, 11)).toThrow("Out of bounds");
  });

  it("receive attack hit", () => {
    gameboard.place(ShipType.Battleship, 4, "h", [0, 0]);
    expect(gameboard.receiveAttack(0, 1)).toBe(true);
  });

  it("receive attack miss", () => {
    gameboard.place(ShipType.Battleship, 4, "h", [0, 0]);
    expect(gameboard.receiveAttack(1, 1)).toBe(false);
  });

  it("receive attack sunk ship", () => {
    gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    expect(gameboard.receiveAttack(0, 0)).toBe(true);
    // expect value of enum
    expect(gameboard.receiveAttack(0, 1)).toBe(5);
  });

  it("not all ships are sunk", () => {
    gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    expect(gameboard.receiveAttack(0, 0)).toBe(true);
    expect(gameboard.allShipsAreSunk()).toBe(false);
  });

  it("all ships are sunk", () => {
    gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    expect(gameboard.receiveAttack(0, 0)).toBe(true);
    expect(gameboard.receiveAttack(0, 1)).toBe(5);
    expect(gameboard.allShipsAreSunk()).toBe(true);
  });

  it("adds the ship properties strictly to the placedShips dictionary", () => {
    gameboard.place(ShipType.Cruiser, 3, "v", [2, 2]);
    const record = gameboard.getPlacedShipByType(ShipType.Cruiser);

    expect(record).toBeDefined();
    expect(record.ship.length).toBe(3);
    expect(record.alignment).toBe("v");
    expect(record.start).toEqual([2, 2]);
  });

  it("removes a ship entirely from the oceanGrid", () => {
    gameboard.place(ShipType.Submarine, 3, "h", [5, 5]);
    gameboard.remove(ShipType.Submarine);

    expect(gameboard.oceanGrid[5][5]).toBe(0);
    expect(gameboard.oceanGrid[5][6]).toBe(0);
    expect(gameboard.oceanGrid[5][7]).toBe(0);
  });

  it("removes a ship entirely from the placedShips dictionary", () => {
    gameboard.place(ShipType.Submarine, 3, "h", [5, 5]);
    gameboard.remove(ShipType.Submarine);

    expect(gameboard.getPlacedShipByType(ShipType.Submarine)).toBeUndefined();
  });

  it("strictly updates the oceanGrid to 7 when an attack misses", () => {
    gameboard.receiveAttack(5, 5);
    expect(gameboard.oceanGrid[5][5]).toBe(7);
  });

  it("strictly updates the oceanGrid to 6 when an attack hits a floating ship", () => {
    gameboard.place(ShipType.Destroyer, 2, "v", [2, 2]);
    gameboard.receiveAttack(2, 2);
    expect(gameboard.oceanGrid[2][2]).toBe(6);
  });

  it("throws strictly 'Already hit' if attacking a coordinate that was already missed (7)", () => {
    gameboard.receiveAttack(1, 1); // Turns to 7
    expect(() => gameboard.receiveAttack(1, 1)).toThrow("Already hit");
  });

  it("throws strictly 'Already hit' if attacking a coordinate that was already hit (6)", () => {
    gameboard.place(ShipType.Destroyer, 2, "v", [0, 0]);
    gameboard.receiveAttack(0, 0); // Turns to 6
    expect(() => gameboard.receiveAttack(0, 0)).toThrow("Already hit");
  });

  it("throws 'Out of bounds' strictly for negative X coordinates", () => {
    expect(() => gameboard.receiveAttack(-1, 5)).toThrow("Out of bounds");
  });

  it("throws 'Out of bounds' strictly for negative Y coordinates", () => {
    expect(() => gameboard.receiveAttack(5, -1)).toThrow("Out of bounds");
  });

  it("returns strictly false if some ships are sunk but others remain", () => {
    gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);
    gameboard.place(ShipType.Submarine, 3, "h", [2, 2]);

    // Sink the Destroyer
    gameboard.receiveAttack(0, 0);
    gameboard.receiveAttack(0, 1);

    // Submarine remains
    expect(gameboard.allShipsAreSunk()).toBe(false);
  });

  it("returns strictly true when starting with zero ships (edge case)", () => {
    expect(gameboard.allShipsAreSunk()).toBe(true);
  });

  it("prints the grid to the console with precise formatting", () => {
    // Intercept console.log
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});

    // Place a Destroyer (enum value 5) at A1, A2
    gameboard.place(ShipType.Destroyer, 2, "h", [0, 0]);

    gameboard.printGrid(gameboard.oceanGrid);

    expect(consoleSpy).toHaveBeenCalledWith("  1 2 3 4 5 6 7 8 9 10");
    expect(consoleSpy).toHaveBeenCalledWith("A 5 5 0 0 0 0 0 0 0 0 ");
    expect(consoleSpy).toHaveBeenCalledWith("B 0 0 0 0 0 0 0 0 0 0 ");

    // Restore normal console.log behavior
    consoleSpy.mockRestore();
  });
});
