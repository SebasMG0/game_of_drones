import { Player, IPlayer } from '../models/Player';
import { AppError } from '../utils/errorHandler';
import { IPlayerStats } from '../types';

export class PlayerService {
  async createPlayer(name: string): Promise<IPlayer> {
    const player = new Player({ name });
    await player.save();
    return player;
  }

  async getAllPlayers(): Promise<IPlayer[]> {
    return await Player.find().sort({ createdAt: -1 });
  }

  async getPlayerById(id: string): Promise<IPlayer> {
    const player = await Player.findById(id);
    if (!player) {
      throw new AppError('Player not found', 404);
    }
    return player;
  }

  async getPlayerStats(id: string): Promise<IPlayerStats> {
    const player = await this.getPlayerById(id);
    
    const totalMatches = player.wins + player.losses;
    const winRate = totalMatches > 0 ? (player.wins / totalMatches) * 100 : 0;

    return {
      totalMatches,
      wins: player.wins,
      losses: player.losses,
      winRate: winRate,
    };
  }

  async updatePlayerRecord(playerId: string, isWinner: boolean): Promise<void> {
    const updateField = isWinner ? { $inc: { wins: 1 } } : { $inc: { losses: 1 } };
    await Player.findByIdAndUpdate(playerId, updateField);
  }

  async getLeaderboard(limit: number = 10): Promise<IPlayer[]> {
    return await Player.find()
      .sort({ wins: -1, losses: 1 })
      .limit(limit);
  }
}
