import { PlayerService } from '../playerService';
import { Player } from '../../models/Player';

// Mock the Player model
jest.mock('../../models/Player');

describe('PlayerService', () => {
  let playerService: PlayerService;

  beforeEach(() => {
    playerService = new PlayerService();
    jest.clearAllMocks();
  });

  describe('createPlayer', () => {
    it('should create a new player', async () => {
      const mockPlayer = {
        _id: '123',
        name: 'John Doe',
        wins: 0,
        losses: 0,
        save: jest.fn().mockResolvedValue(true),
      };

      (Player as any).mockImplementation(() => mockPlayer);

      const result = await playerService.createPlayer('John Doe');

      expect(result.name).toBe('John Doe');
      expect(mockPlayer.save).toHaveBeenCalled();
    });
  });

  describe('getPlayerStats', () => {
    it('should calculate player statistics correctly', async () => {
      const mockPlayer = {
        _id: '123',
        name: 'John Doe',
        wins: 7,
        losses: 3,
      };

      jest.spyOn(playerService, 'getPlayerById').mockResolvedValue(mockPlayer as any);

      const stats = await playerService.getPlayerStats('123');

      expect(stats.totalMatches).toBe(10);
      expect(stats.wins).toBe(7);
      expect(stats.losses).toBe(3);
      expect(stats.winRate).toBe(70);
    });

    it('should handle zero matches', async () => {
      const mockPlayer = {
        _id: '123',
        name: 'New Player',
        wins: 0,
        losses: 0,
      };

      jest.spyOn(playerService, 'getPlayerById').mockResolvedValue(mockPlayer as any);

      const stats = await playerService.getPlayerStats('123');

      expect(stats.totalMatches).toBe(0);
      expect(stats.winRate).toBe(0);
    });
  });
});
