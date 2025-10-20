import { Request, Response } from 'express';
import { LLMService } from '../services/llmService';
import { MatchService } from '../services/matchService';
import { asyncHandler } from '../utils/errorHandler';

const llmService = new LLMService();
const matchService = new MatchService();

/**
 * @route   GET /api/summary/:matchId
 */
export const getMatchSummary = asyncHandler(async (req: Request, res: Response) => {
  const { matchId } = req.params;

  // Get match data
  const match = await matchService.getMatchById(matchId);

  // Generate summary
  const summary = await llmService.generateMatchSummary(match);

  res.status(200).json({
    status: 'success',
    data: {
      matchId: match._id,
      summary,
      llmEnabled: llmService.isAvailable(),
      match: {
        players: match.players.map((p: any) => ({ id: p._id, name: p.name })),
        status: match.status,
        rounds: match.rounds.length,
        winner: match.winner,
      },
    },
  });
});
