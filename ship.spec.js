import Ship from "./ship.js";
import { ShipType } from "./ship-type.js";

describe("Ship", () => {
  let ship;

  beforeEach(() => {
    ship = new Ship(ShipType.Battleship, 4);
  });

  it("hit()", () => {
    ship.hit();
    expect(ship.hits).toEqual(1);
  });

  it("isSunk() is false after ship is hit once", () => {
    ship.hit();
    expect(ship.isSunk()).toEqual(false);
  });

  it("isSunk() is true after ship is hit as many times as the length", () => {
    for (let i = 0; i < ship.length; i++) {
      ship.hit();
    }
    expect(ship.isSunk()).toEqual(true);
  });
});
