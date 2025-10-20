import { Request, Response } from 'express';
import { MatchService } from '../services/matchService';
import { asyncHandler, AppError } from '../utils/errorHandler';
import { isValidMove } from '../utils/gameLogic';

const matchService = new MatchService();

/**
 * @route   POST /api/matches
 */
export const createMatch = asyncHandler(async (req: Request, res: Response) => {
  const { player1Id, player2Id } = req.body;
  const match = await matchService.createMatch(player1Id, player2Id);

  res.status(201).json({
    status: 'success',
    data: { match },
  });
});

/**
 * @route   GET /api/matches/:id
 */
export const getMatchById = asyncHandler(async (req: Request, res: Response) => {
  const match = await matchService.getMatchById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { match },
  });
});

/**
 * @route   POST /api/matches/:id/move
 */
export const registerMove = asyncHandler(async (req: Request, res: Response) => {
  const { playerId, move } = req.body;
  const { id: matchId } = req.params;

  if (!isValidMove(move)) {
    throw new AppError('Invalid move. Must be rock, paper, or scissors', 400);
  }

  const match = await matchService.registerMove(matchId, playerId, move);

  res.status(200).json({
    status: 'success',
    data: { match },
  });
});

/**
 * @route   GET /api/matches
 */
export const getAllMatches = asyncHandler(async (req: Request, res: Response) => {
  const status = req.query.status as 'playing' | 'finished' | undefined;
  const matches = await matchService.getAllMatches(status);

  res.status(200).json({
    status: 'success',
    results: matches.length,
    data: { matches },
  });
});

/**
 * @route   GET /api/matches/player/:playerId
 */
export const getPlayerMatches = asyncHandler(async (req: Request, res: Response) => {
  const matches = await matchService.getPlayerMatches(req.params.playerId);

  res.status(200).json({
    status: 'success',
    results: matches.length,
    data: { matches },
  });
});
