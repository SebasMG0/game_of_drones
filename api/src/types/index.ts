export type Move = 'rock' | 'paper' | 'scissors';
export type MatchStatus = 'playing' | 'finished';

export interface IRound {
  round: number;
  move1: Move;
  move2: Move;
  winner: string | null;
}

export interface IPlayerStats {
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
}
