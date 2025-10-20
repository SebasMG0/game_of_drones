import { Request, Response, NextFunction } from 'express';
import { body, param, validationResult } from 'express-validator';
import { AppError } from '../utils/errorHandler';

/**
 * Middleware to check validation results
 */
export const validate = (req: Request, _res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg).join(', ');
    throw new AppError(errorMessages, 400);
  }
  next();
};

/**
 * Validation rules for creating a player
 */
export const createPlayerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  validate,
];

/**
 * Validation rules for creating a match
 */
export const createMatchValidation = [
  body('player1Id')
    .notEmpty()
    .withMessage('Player 1 ID is required')
    .isMongoId()
    .withMessage('Invalid player 1 ID format'),
  body('player2Id')
    .notEmpty()
    .withMessage('Player 2 ID is required')
    .isMongoId()
    .withMessage('Invalid player 2 ID format'),
  validate,
];

/**
 * Validation rules for registering a move
 */
export const registerMoveValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid match ID format'),
  body('playerId')
    .notEmpty()
    .withMessage('Player ID is required')
    .isMongoId()
    .withMessage('Invalid player ID format'),
  body('move')
    .notEmpty()
    .withMessage('Move is required')
    .isIn(['rock', 'paper', 'scissors'])
    .withMessage('Move must be rock, paper, or scissors'),
  validate,
];

/**
 * Validation rules for MongoDB ObjectId params
 */
export const mongoIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  validate,
];
