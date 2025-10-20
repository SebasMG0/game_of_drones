import { useEffect, useState } from 'react';
import { socketService } from '../services/socket';
import type { Match, Move } from '../types';

interface UseWebSocketReturn {
  isConnected: boolean;
  joinGame: (matchId: string, playerId: string, playerName: string) => void;
  sendMove: (matchId: string, playerId: string, move: Move) => void;
  match: Match | null;
  lastRoundResult: any;
  matchEnded: boolean;
  winner: string | null;
}

export const useWebSocket = (): UseWebSocketReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);
  const [lastRoundResult, setLastRoundResult] = useState<any>(null);
  const [matchEnded, setMatchEnded] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    const socket = socketService.connect();

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('matchState', (data: { match: Match }) => {
      setMatch(data.match);
    });

    socket.on('playerJoined', (data: any) => {
      console.log('Player joined:', data);
    });

    socket.on('playerMove', (data: any) => {
      console.log('Player move:', data);
    });

    socket.on('roundResult', (data: any) => {
      console.log('Round result:', data);
      setLastRoundResult(data);
      
      // Update match with new round
      setMatch((prevMatch) => {
        if (!prevMatch) return prevMatch;
        return {
          ...prevMatch,
          rounds: [...prevMatch.rounds, {
            round: data.round,
            move1: data.move1,
            move2: data.move2,
            winner: data.winner,
          }],
        };
      });
    });

    socket.on('matchEnd', (data: any) => {
      console.log('Match ended:', data);
      setMatchEnded(true);
      setWinner(data.winner);
      setMatch(data.match);
    });

    socket.on('error', (error: any) => {
      console.error('Socket error:', error);
    });

    return () => {
      socketService.disconnect();
    };
  }, []);

  const joinGame = (matchId: string, playerId: string, playerName: string) => {
    socketService.joinGame(matchId, playerId, playerName);
  };

  const sendMove = (matchId: string, playerId: string, move: Move) => {
    socketService.sendMove(matchId, playerId, move);
  };

  return {
    isConnected,
    joinGame,
    sendMove,
    match,
    lastRoundResult,
    matchEnded,
    winner,
  };
};
