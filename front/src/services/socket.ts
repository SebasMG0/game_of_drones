import { io, Socket } from 'socket.io-client';
import type { Move } from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (!this.socket) {
      this.socket = io(WS_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('Connected to WebSocket');
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from WebSocket');
      });

      this.socket.on('error', (error: any) => {
        console.error('WebSocket error:', error);
      });
    }

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinGame(matchId: string, playerId: string, playerName: string): void {
    console.log('🔌 Socket.joinGame:', { matchId, playerId, playerName, connected: this.socket?.connected });
    if (this.socket) {
      this.socket.emit('joinGame', { matchId, playerId, playerName });
      console.log('✅ joinGame event emitted');
    } else {
      console.error('❌ Socket not initialized');
    }
  }

  sendMove(matchId: string, playerId: string, move: Move): void {
    console.log('🔌 Socket.sendMove:', { matchId, playerId, move, connected: this.socket?.connected });
    if (this.socket) {
      this.socket.emit('playerMove', { matchId, playerId, move });
      console.log('✅ playerMove event emitted');
    } else {
      console.error('❌ Socket not initialized');
    }
  }

  on(event: string, callback: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

export const socketService = new SocketService();
