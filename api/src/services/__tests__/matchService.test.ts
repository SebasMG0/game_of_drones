import { MatchService } from '../matchService';
import { Match } from '../../models/Match';
import { PlayerService } from '../playerService';
import { AppError } from '../../utils/errorHandler';

// Mock dependencies
jest.mock('../../models/Match');
jest.mock('../playerService');

describe('MatchService', () => {
  let matchService: MatchService;
  let mockPlayerService: jest.Mocked<PlayerService>;

  beforeEach(() => {
    matchService = new MatchService();
    mockPlayerService = (matchService as any).playerService;
    jest.clearAllMocks();
  });

  describe('createMatch', () => {
    it('should create a new match between two players', async () => {
      const player1Id = '507f1f77bcf86cd799439011';
      const player2Id = '507f1f77bcf86cd799439012';

      const mockPlayer1 = { _id: player1Id, name: 'Player 1' };
      const mockPlayer2 = { _id: player2Id, name: 'Player 2' };

      mockPlayerService.getPlayerById
        .mockResolvedValueOnce(mockPlayer1 as any)
        .mockResolvedValueOnce(mockPlayer2 as any);

      const mockMatch = {
        _id: '507f1f77bcf86cd799439013',
        players: [player1Id, player2Id],
        rounds: [],
        status: 'playing',
        winner: null,
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue({
          _id: '507f1f77bcf86cd799439013',
          players: [mockPlayer1, mockPlayer2],
          rounds: [],
          status: 'playing',
          winner: null,
        }),
      };

      (Match as any).mockImplementation(() => mockMatch);

      const result = await matchService.createMatch(player1Id, player2Id);

      expect(mockPlayerService.getPlayerById).toHaveBeenCalledWith(player1Id);
      expect(mockPlayerService.getPlayerById).toHaveBeenCalledWith(player2Id);
      expect(mockMatch.save).toHaveBeenCalled();
      expect(result.status).toBe('playing');
    });

    it('should throw error if player tries to play against themselves', async () => {
      const playerId = '507f1f77bcf86cd799439011';

      mockPlayerService.getPlayerById.mockResolvedValue({ _id: playerId, name: 'Player' } as any);

      await expect(matchService.createMatch(playerId, playerId)).rejects.toThrow(AppError);
    });
  });

  describe('getMatchById', () => {
    it('should return a match by id', async () => {
      const matchId = '507f1f77bcf86cd799439013';
      const mockMatch = {
        _id: matchId,
        players: [],
        rounds: [],
        status: 'playing',
      };

      (Match.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockMatch),
      });

      const result = await matchService.getMatchById(matchId);

      expect(Match.findById).toHaveBeenCalledWith(matchId);
      expect(result._id).toBe(matchId);
    });

    it('should throw error if match not found', async () => {
      (Match.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });

      await expect(matchService.getMatchById('invalid-id')).rejects.toThrow(AppError);
    });
  });

  describe('getAllMatches', () => {
    it('should return all matches', async () => {
      const mockMatches = [
        { _id: '1', status: 'playing' },
        { _id: '2', status: 'finished' },
      ];

      (Match.find as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue(mockMatches),
        }),
      });

      const result = await matchService.getAllMatches();

      expect(Match.find).toHaveBeenCalled();
      expect(result).toHaveLength(2);
    });
  });

  describe('calculateScores', () => {
    it('should calculate scores correctly', () => {
      const mockMatch = {
        players: [
          { _id: 'player1' },
          { _id: 'player2' },
        ],
        rounds: [
          { winner: 'player1' },
          { winner: 'player1' },
          { winner: 'player2' },
        ],
      } as any;

      const scores = matchService.calculateScores(mockMatch);

      expect(scores).toEqual([2, 1]);
    });

    it('should handle ties in rounds', () => {
      const mockMatch = {
        players: [
          { _id: 'player1' },
          { _id: 'player2' },
        ],
        rounds: [
          { winner: null },
          { winner: 'player1' },
        ],
      } as any;

      const scores = matchService.calculateScores(mockMatch);

      expect(scores).toEqual([1, 0]);
    });
  });
});
