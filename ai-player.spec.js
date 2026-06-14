import Player from "./player.js";
import AIPlayer from "./ai-player.js";
import { PlayerType } from "./player-type.js";
import { ShipType } from "./ship-type.js";

// --- HELPER FUNCTIONS ---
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

// --- THE MAIN TEST SUITE ---
describe("AIPlayer Intelligence", () => {
  let aiPlayer;
  let opponent;

  // This gives you a fresh gameboard for every single test automatically!
  beforeEach(() => {
    aiPlayer = new AIPlayer(PlayerType.Computer, "AI");
    opponent = new Player(PlayerType.Real, "Human");
  });

  describe("Hunt Mode (Searching for Ships)", () => {
    it("never selects an already-attacked coordinate in Hunt Mode", () => {
      // 1. Arrange: Fill the AI's memory with almost the entire board
      // (Pretend it has fired 99 times and missed every single one)
      for (let x = 0; x < 10; x++) {
        for (let y = 0; y < 10; y++) {
          if (x !== 9 || y !== 9) {
            // Leave ONLY [9, 9] empty
            aiPlayer.declareAttack(opponent, x, y);
          }
        }
      }

      // 2. Act: Ask for a random move
      const coords = aiPlayer.plotFiringCoordinates().split(",");

      // 3. Assert: The AI MUST pick the only remaining spot [9, 9]
      expect(coords[0]).toBe("9");
      expect(coords[1]).toBe("9");
    });

    it("returns null (or handles safely) when the board is completely full", () => {
      // Fill the memory with all 100 coordinates
      for (let x = 0; x < 10; x++) {
        for (let y = 0; y < 10; y++) {
          aiPlayer.declareAttack(opponent, x, y);
        }
      }

      // Act & Assert: It should smoothly return null/undefined
      // instead of getting stuck in an infinite loop
      expect(aiPlayer.plotFiringCoordinates()).toBeFalsy();
    });
  });

  describe("Destroy Mode (Tracking a Target)", () => {
    it("follows the Right -> Left -> Up -> Down sequence", () => {
      // 1. Arrange: Give the AI a single confirmed hit
      opponent.gameboard.place(ShipType.Submarine, 3, "v", [5, 5]);
      aiPlayer.declareAttack(opponent, 5, 5);

      // 2. Act & Assert: It should try Right first (y + 1)
      expect(aiPlayer.plotFiringCoordinates()).toBe("5,6");
      aiPlayer.declareAttack(opponent, 5, 6);

      // Next should be Left (y - 1)
      expect(aiPlayer.plotFiringCoordinates()).toBe("5,4");
      aiPlayer.declareAttack(opponent, 5, 4);

      // Next should be Up (x - 1)
      expect(aiPlayer.plotFiringCoordinates()).toBe("4,5");
      aiPlayer.declareAttack(opponent, 4, 5);

      // Next should be Down (x + 1)
      expect(aiPlayer.plotFiringCoordinates()).toBe("6,5");
    });

    it("successfully navigates and sinks multiple adjacent ships", () => {
      // A nasty cluster of ships touching each other
      opponent.gameboard.place(ShipType.Destroyer, 2, "h", [4, 4]);
      opponent.gameboard.place(ShipType.Submarine, 3, "v", [3, 3]);
      opponent.gameboard.place(ShipType.Cruiser, 3, "v", [5, 4]);
      opponent.gameboard.place(ShipType.Battleship, 4, "v", [5, 5]);
      opponent.gameboard.place(ShipType.Carrier, 5, "v", [3, 6]);

      // Give the AI a hit right in the middle of the mess
      aiPlayer.declareAttack(opponent, 5, 3);

      // Let it figure out the rest
      const shotsToClear = letAIFinishTargetMode(aiPlayer, opponent);

      // 1. Did it clear its memory?
      expect(aiPlayer.currentTargets.size).toBe(0);

      // 2. Did it actually sink all three ships?
      // (Assuming your gameboard tracks if all ships are sunk)
      expect(opponent.isDefeated()).toBe(true);

      // 3. Ensure it didn't get stuck in an infinite loop
      expect(shotsToClear).toBeLessThan(30);
    });
  });

  describe("Corner Boundary Guarantees", () => {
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
      // Place horizontally ending at [0, 9]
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
      // Place vertically ending at [9, 0]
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
      // Place vertically ending at [9, 9]
      opponent.gameboard.place(ShipType.Destroyer, 2, "v", [8, 9]);
      aiPlayer.declareAttack(opponent, 9, 9);
      letAIFinishTargetMode(aiPlayer, opponent);

      aiPlayer.previousAttacks.forEach((coord) => {
        const [x, y] = coord.split(",").map(Number);
        expect(x).toBeLessThanOrEqual(9);
        expect(y).toBeLessThanOrEqual(9);
      });
    });
  });
  //
  // describe("Memory Management", () => {
  //   it("removes ONLY the sunk ship's coordinates from currentTargets", () => {
  //     // 1. Arrange: Place a small ship and attack it to sink it
  //     opponent.gameboard.place(ShipType.Destroyer, 2, "v", [0, 0]); // Covers 0,0 and 1,0
  //
  //     // Manually add the target and an accidental adjacent hit to the AI's memory
  //     aiPlayer.currentTargets.add("0,0");
  //     aiPlayer.currentTargets.add("1,0");
  //     aiPlayer.currentTargets.add("1,1"); // The accidental adjacent hit!
  //
  //     // 2. Act: Fire the shots to sink the Destroyer
  //     aiPlayer.declareAttack(opponent, 0, 0);
  //     aiPlayer.declareAttack(opponent, 1, 0); // This shot sinks the ship!
  //
  //     // 3. Assert: The AI should have cleared 0,0 and 1,0, but KEPT 1,1
  //     expect(aiPlayer.currentTargets.size).toBe(1);
  //     expect(aiPlayer.currentTargets.has("1,1")).toBe(true);
  //     expect(aiPlayer.currentTargets.has("0,0")).toBe(false);
  //     expect(aiPlayer.currentTargets.has("1,0")).toBe(false);
  //   });
  // });
});
