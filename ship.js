export default class Ship {
  constructor(type, length) {
    this.type = type;
    this.length = length;
    this.hits = 0;
  }

  hit() {
    this.hits++;
  }

  isSunk() {
    if (this.hits === this.length) {
      return true;
    }
    return false;
  }
}
