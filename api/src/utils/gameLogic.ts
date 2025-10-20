import { Move } from '../types';

/**
 * Determines the winner of a round based on game rules
 * @param move1 - First player's move
 * @param move2 - Second player's move
 * @returns 1 if player 1 wins, 2 if player 2 wins, 0 for tie
 */
export const determineRoundWinner = (move1: Move, move2: Move): number => {
  if (move1 === move2) {
    return 0; // Tie
  }

  const winningCombinations: Record<Move, Move> = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper',
  };

  return winningCombinations[move1] === move2 ? 1 : 2;
};

/**
 * Validates if a string is a valid move
 * @param move - Move to validate
 * @returns true if valid, false otherwise
 */
export const isValidMove = (move: string): move is Move => {
  return ['rock', 'paper', 'scissors'].includes(move);
};
