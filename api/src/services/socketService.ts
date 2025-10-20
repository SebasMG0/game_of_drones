import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { logger } from '../utils/logger';
import { MatchService } from './matchService';
import { Move } from '../types';

interface GameRoom {
  matchId: string;
  players: Map<string, { socketId: string; playerId: string; name: string }>;
}

export class SocketService {
  private io: SocketIOServer;
  private matchService: MatchService;
  private gameRooms: Map<string, GameRoom>;

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
      },
    });

    this.matchService = new MatchService();
    this.gameRooms = new Map();
    this.initialize();
  }

  private initialize(): void {
    this.io.on('connection', (socket: Socket) => {
      logger.info(`Client connected: ${socket.id}`);

      socket.on('joinGame', (data) => this.handleJoinGame(socket, data));
      socket.on('playerMove', (data) => this.handlePlayerMove(socket, data));
      socket.on('disconnect', () => this.handleDisconnect(socket));
    });
  }

  private async handleJoinGame(
    socket: Socket,
    data: { matchId: string; playerId: string; playerName: string }
  ): Promise<void> {
    try {
      const { matchId, playerId, playerName } = data;

      // Verificar que la partida existe
      const match = await this.matchService.getMatchById(matchId);

      // Verificar que el jugador es parte de la partida
      const isPlayerInMatch = match.players.some(
        (p) => p._id.toString() === playerId
      );

      if (!isPlayerInMatch) {
        socket.emit('error', { message: 'Player not in this match' });
        return;
      }

      // Unirse a la sala
      socket.join(matchId);

      // Registrar jugador en la sala
      if (!this.gameRooms.has(matchId)) {
        this.gameRooms.set(matchId, {
          matchId,
          players: new Map(),
        });
      }

      const room = this.gameRooms.get(matchId)!;
      room.players.set(playerId, {
        socketId: socket.id,
        playerId,
        name: playerName,
      });

      logger.info(`Player ${playerName} joined match ${matchId}`);

      // Notificar a todos en la sala
      this.io.to(matchId).emit('playerJoined', {
        playerId,
        playerName,
        playersCount: room.players.size,
      });

      // Enviar estado actual de la partida
      socket.emit('matchState', {
        match: {
          _id: match._id,
          players: match.players,
          rounds: match.rounds,
          status: match.status,
          winner: match.winner,
        },
      });
    } catch (error) {
      logger.error('Error in joinGame', error);
      socket.emit('error', { message: 'Failed to join game' });
    }
  }

  private async handlePlayerMove(
    socket: Socket,
    data: { matchId: string; playerId: string; move: Move }
  ): Promise<void> {
    try {
      const { matchId, playerId, move } = data;

      logger.info(`Player ${playerId} made move ${move} in match ${matchId}`);

      // Registrar el movimiento
      const updatedMatch = await this.matchService.registerMove(
        matchId,
        playerId,
        move
      );

      // Notificar a todos en la sala
      this.io.to(matchId).emit('playerMove', {
        playerId,
        move,
      });

      // Verificar si hay una nueva ronda completada
      if (updatedMatch.rounds && updatedMatch.rounds.length > 0) {
        const latestRound = updatedMatch.rounds[updatedMatch.rounds.length - 1];

        // Solo emitir si la ronda tiene todos los datos
        if (latestRound && latestRound.move1 && latestRound.move2) {
          // Emitir resultado de la ronda
          this.io.to(matchId).emit('roundResult', {
            round: latestRound.round,
            move1: latestRound.move1,
            move2: latestRound.move2,
            winner: latestRound.winner,
            scores: this.matchService.calculateScores(updatedMatch),
          });

          // Si la partida terminó
          if (updatedMatch.status === 'finished') {
            this.io.to(matchId).emit('matchEnd', {
              winner: updatedMatch.winner,
              finalScores: this.matchService.calculateScores(updatedMatch),
              match: {
                _id: updatedMatch._id,
                players: updatedMatch.players,
                rounds: updatedMatch.rounds,
                status: updatedMatch.status,
                winner: updatedMatch.winner,
              },
            });

            // Limpiar la sala
            this.gameRooms.delete(matchId);
            logger.info(`Match ${matchId} ended`);
          }
        }
      }
    } catch (error) {
      logger.error('Error in playerMove', error);
      socket.emit('error', { message: 'Failed to register move' });
    }
  }

  private handleDisconnect(socket: Socket): void {
    logger.info(`Client disconnected: ${socket.id}`);

    // Buscar y remover el jugador de las salas
    for (const [matchId, room] of this.gameRooms.entries()) {
      for (const [playerId, playerData] of room.players.entries()) {
        if (playerData.socketId === socket.id) {
          room.players.delete(playerId);
          logger.info(`Player ${playerId} left match ${matchId}`);

          // Notificar a otros jugadores
          this.io.to(matchId).emit('playerLeft', {
            playerId,
            playerName: playerData.name,
          });

          // Si la sala está vacía, eliminarla
          if (room.players.size === 0) {
            this.gameRooms.delete(matchId);
          }

          break;
        }
      }
    }
  }

  public getIO(): SocketIOServer {
    return this.io;
  }
}
