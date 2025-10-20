export type Move = 'rock' | 'paper' | 'scissors';

export interface Player {
  _id: string;
  name: string;
  wins: number;
  losses: number;
  createdAt: string;
}

export interface Round {
  round: number;
  move1: Move;
  move2: Move;
  winner: string | null;
}

export interface Match {
  _id: string;
  players: Player[];
  rounds: Round[];
  status: 'playing' | 'finished';
  winner: string | null;
  createdAt: string;
}

export interface GameState {
  match: Match | null;
  currentPlayer: Player | null;
  isConnected: boolean;
  waitingForOpponent: boolean;
  currentMove: Move | null;
}
