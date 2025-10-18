/**
 * Constantes de la aplicación
 * Centraliza valores que no cambian para evitar "magic numbers"
 */

export const GAME_CONSTANTS = {
  ROUNDS_TO_WIN: 3,
  MIN_PLAYER_NAME_LENGTH: 2,
  MAX_PLAYER_NAME_LENGTH: 50,
  PLAYERS_PER_MATCH: 2,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const VALIDATION_MESSAGES = {
  PLAYER_NAME_REQUIRED: 'Name is required',
  PLAYER_NAME_LENGTH: 'Name must be between 2 and 50 characters',
  PLAYER_NOT_FOUND: 'Player not found',
  PLAYER_CANNOT_PLAY_SELF: 'A player cannot play against themselves',
  MATCH_NOT_FOUND: 'Match not found',
  MATCH_ALREADY_FINISHED: 'This match has already finished',
  PLAYER_NOT_IN_MATCH: 'Player is not part of this match',
  INVALID_MOVE: 'Invalid move. Must be rock, paper, or scissors',
  INVALID_ID_FORMAT: 'Invalid ID format',
} as const;
