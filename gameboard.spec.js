import GameBoard from "./gameboard.js";
import Ship from "./ship.js";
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
});
