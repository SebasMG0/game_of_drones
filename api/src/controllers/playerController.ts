import { Request, Response } from 'express';
import { PlayerService } from '../services/playerService';
import { asyncHandler } from '../utils/errorHandler';

const playerService = new PlayerService();

/**
 * @route   POST /api/players
 */
export const createPlayer = asyncHandler(async (req: Request, res: Response) => {
  const { name } = req.body;
  const player = await playerService.createPlayer(name);

  res.status(201).json({
    status: 'success',
    data: { player },
  });
});

/**
 * @route   GET /api/players
 */
export const getAllPlayers = asyncHandler(async (_req: Request, res: Response) => {
  const players = await playerService.getAllPlayers();

  res.status(200).json({
    status: 'success',
    results: players.length,
    data: { players },
  });
});

/**
 * @route   GET /api/players/:id
 */
export const getPlayerById = asyncHandler(async (req: Request, res: Response) => {
  const player = await playerService.getPlayerById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { player },
  });
});

/**
 * @route   GET /api/players/:id/stats
 */
export const getPlayerStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await playerService.getPlayerStats(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { stats },
  });
});

/**
 * @route   GET /api/players/leaderboard
 */
export const getLeaderboard = asyncHandler(async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const players = await playerService.getLeaderboard(limit);

  res.status(200).json({
    status: 'success',
    results: players.length,
    data: { players },
  });
});
