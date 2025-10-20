import { Router } from 'express';
import {
  createMatch,
  getMatchById,
  registerMove,
  getAllMatches,
  getPlayerMatches,
} from '../controllers/matchController';
import {
  createMatchValidation,
  registerMoveValidation,
  mongoIdValidation,
} from '../middlewares/validation';

const router = Router();

/*
 * Definition of the match routes
 */
router.post('/', createMatchValidation, createMatch);
router.get('/', getAllMatches);
router.get('/player/:playerId', mongoIdValidation, getPlayerMatches);
router.get('/:id', mongoIdValidation, getMatchById);
router.post('/:id/move', registerMoveValidation, registerMove);

export default router;
