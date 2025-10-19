import mongoose from 'mongoose';
import { Match, IMatch } from '../models/Match';
import { AppError } from '../utils/errorHandler';
import { Move, IRound } from '../types';
import { determineRoundWinner } from '../utils/gameLogic';
import { PlayerService } from './playerService';
import { GAME_CONSTANTS, HTTP_STATUS, VALIDATION_MESSAGES } from '../config/constants';

export class MatchService {
  private playerService: PlayerService;

  constructor() {
    this.playerService = new PlayerService();
  }

  async createMatch(player1Id: string, player2Id: string): Promise<IMatch> {
    // Validate players exist
    await this.playerService.getPlayerById(player1Id);
    await this.playerService.getPlayerById(player2Id);

    if (player1Id === player2Id) {
      throw new AppError(VALIDATION_MESSAGES.PLAYER_CANNOT_PLAY_SELF, HTTP_STATUS.BAD_REQUEST);
    }

    const match = new Match({
      players: [
        new mongoose.Types.ObjectId(player1Id),
        new mongoose.Types.ObjectId(player2Id),
      ],
      rounds: [],
      status: 'playing',
      winner: null,
    });

    await match.save();
    return await match.populate('players');
  }

  async getMatchById(id: string): Promise<IMatch> {
    const match = await Match.findById(id).populate('players winner');
    if (!match) {
      throw new AppError(VALIDATION_MESSAGES.MATCH_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }
    return match;
  }

  async registerMove(
    matchId: string,
    playerId: string,
    move: Move
  ): Promise<IMatch> {
    const match = await this.getMatchById(matchId);

    if (match.status === 'finished') {
      throw new AppError(VALIDATION_MESSAGES.MATCH_ALREADY_FINISHED, HTTP_STATUS.BAD_REQUEST);
    }

    // Validate player is part of the match
    const playerIndex = match.players.findIndex(
      (p) => p._id.toString() === playerId
    );
    if (playerIndex === -1) {
      throw new AppError(VALIDATION_MESSAGES.PLAYER_NOT_IN_MATCH, HTTP_STATUS.FORBIDDEN);
    }

    const currentRound = match.rounds.length;
    const pendingMoves = this.getPendingMoves(matchId);

    if (!pendingMoves.has(matchId)) {
      pendingMoves.set(matchId, new Map());
    }
    const matchMoves = pendingMoves.get(matchId)!;
    matchMoves.set(playerId, move);

    if (matchMoves.size === 2) {
      const moves = Array.from(matchMoves.values()) as [Move, Move];
      const roundWinner = determineRoundWinner(moves[0], moves[1]);

      const round: IRound = {
        round: currentRound + 1,
        move1: moves[0],
        move2: moves[1],
        winner: roundWinner === 0 ? null : match.players[roundWinner - 1]._id.toString(),
      };

      match.rounds.push(round);

      // Check if match is finished (first to ROUNDS_TO_WIN)
      const scores = this.calculateScores(match);
      const maxScore = Math.max(...scores);

      if (maxScore >= GAME_CONSTANTS.ROUNDS_TO_WIN) {
        match.status = 'finished';
        const winnerIndex = scores.indexOf(maxScore);
        match.winner = match.players[winnerIndex]._id;

        // Update player records
        await this.playerService.updatePlayerRecord(
          match.players[winnerIndex]._id.toString(),
          true
        );
        await this.playerService.updatePlayerRecord(
          match.players[1 - winnerIndex]._id.toString(),
          false
        );
      }

      await match.save();
      pendingMoves.delete(matchId);
    }

    return await match.populate('players winner');
  }

  private calculateScores(match: IMatch): [number, number] {
    const scores: [number, number] = [0, 0];
    
    for (const round of match.rounds) {
      if (round.winner) {
        const winnerIndex = match.players.findIndex(
          (p) => p._id.toString() === round.winner
        );
        if (winnerIndex !== -1) {
          scores[winnerIndex]++;
        }
      }
    }

    return scores;
  }

  async getAllMatches(status?: 'playing' | 'finished'): Promise<IMatch[]> {
    const filter = status ? { status } : {};
    return await Match.find(filter)
      .populate('players winner')
      .sort({ createdAt: -1 });
  }

  async getPlayerMatches(playerId: string): Promise<IMatch[]> {
    await this.playerService.getPlayerById(playerId);
    
    return await Match.find({
      players: new mongoose.Types.ObjectId(playerId),
    })
      .populate('players winner')
      .sort({ createdAt: -1 });
  }

  private pendingMovesStore = new Map<string, Map<string, Move>>();

  private getPendingMoves(_matchId: string): Map<string, Map<string, Move>> {
    return this.pendingMovesStore;
  }
}
