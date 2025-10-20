import { determineRoundWinner, isValidMove } from '../gameLogic';

describe('Game Logic', () => {
  describe('determineRoundWinner', () => {
    it('should return 0 for a tie', () => {
      expect(determineRoundWinner('rock', 'rock')).toBe(0);
      expect(determineRoundWinner('paper', 'paper')).toBe(0);
      expect(determineRoundWinner('scissors', 'scissors')).toBe(0);
    });

    it('should return 1 when player 1 wins', () => {
      expect(determineRoundWinner('rock', 'scissors')).toBe(1);
      expect(determineRoundWinner('paper', 'rock')).toBe(1);
      expect(determineRoundWinner('scissors', 'paper')).toBe(1);
    });

    it('should return 2 when player 2 wins', () => {
      expect(determineRoundWinner('scissors', 'rock')).toBe(2);
      expect(determineRoundWinner('rock', 'paper')).toBe(2);
      expect(determineRoundWinner('paper', 'scissors')).toBe(2);
    });
  });

  describe('isValidMove', () => {
    it('should return true for valid moves', () => {
      expect(isValidMove('rock')).toBe(true);
      expect(isValidMove('paper')).toBe(true);
      expect(isValidMove('scissors')).toBe(true);
    });

    it('should return false for invalid moves', () => {
      expect(isValidMove('invalid')).toBe(false);
      expect(isValidMove('stone')).toBe(false);
      expect(isValidMove('')).toBe(false);
      expect(isValidMove('ROCK')).toBe(false);
    });
  });
});
