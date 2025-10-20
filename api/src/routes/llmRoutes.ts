import { Router } from 'express';
import { getMatchSummary } from '../controllers/llmController';
import { param } from 'express-validator';
import { validate } from '../middlewares/validation';

const router = Router();

/**
 * @route   GET /api/summary/:matchId
 * @desc    Get AI-generated summary of a match
 */
router.get(
  '/:matchId',
  [
    param('matchId').isMongoId().withMessage('Invalid match ID format'),
    validate,
  ],
  getMatchSummary
);

export default router;
