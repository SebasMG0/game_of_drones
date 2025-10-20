import { Router } from 'express';
import {
  createPlayer,
  getAllPlayers,
  getPlayerById,
  getPlayerStats,
  getLeaderboard,
} from '../controllers/playerController';
import {
  createPlayerValidation,
  mongoIdValidation,
} from '../middlewares/validation';

const router = Router();

router.post('/', createPlayerValidation, createPlayer);
router.get('/', getAllPlayers);
router.get('/leaderboard', getLeaderboard);
router.get('/:id', mongoIdValidation, getPlayerById);
router.get('/:id/stats', mongoIdValidation, getPlayerStats);

export default router;
