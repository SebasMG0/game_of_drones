import { useState, useEffect } from 'react';
import { playerApi, matchApi } from './services/api';
import type { Player, Match, Move } from './types';
import { useWebSocket } from './hooks/useWebSocket';
import './App.css';

function App() {
  const [view, setView] = useState<'home' | 'game'>('home');
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string>('');
  
  const { isConnected, joinGame, sendMove, match, matchEnded, winner } = useWebSocket();

  useEffect(() => {
    loadPlayers();
  }, []);

  useEffect(() => {
    if (match) {
      setCurrentMatch(match);
    }
  }, [match]);

  const loadPlayers = async () => {
    try {
      const data = await playerApi.getAll();
      setPlayers(data);
    } catch (error) {
      console.error('Error loading players:', error);
    }
  };

  const handleCreatePlayer = async () => {
    if (!newPlayerName.trim()) return;
    
    try {
      setLoading(true);
      await playerApi.create(newPlayerName);
      setNewPlayerName('');
      await loadPlayers();
    } catch (error) {
      console.error('Error creating player:', error);
      alert('Error al crear jugador');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlayer = (playerId: string) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(selectedPlayers.filter(id => id !== playerId));
    } else if (selectedPlayers.length < 2) {
      setSelectedPlayers([...selectedPlayers, playerId]);
    }
  };

  const handleStartMatch = async () => {
    if (selectedPlayers.length !== 2) return;

    try {
      setLoading(true);
      const match = await matchApi.create(selectedPlayers[0], selectedPlayers[1]);
      setCurrentMatch(match);
      setCurrentPlayerId(selectedPlayers[0]);
      setView('game');
      
      // Join WebSocket room
      const player = players.find(p => p._id === selectedPlayers[0]);
      if (player) {
        joinGame(match._id, player._id, player.name);
      }
    } catch (error) {
      console.error('Error starting match:', error);
      alert('Error al iniciar partida');
    } finally {
      setLoading(false);
    }
  };

  const handleMove = (move: Move) => {
    console.log('🎮 handleMove called:', { move, currentMatch: currentMatch?._id, currentPlayerId, isConnected });
    
    if (!currentMatch) {
      console.error('❌ No current match');
      return;
    }
    
    if (!currentPlayerId) {
      console.error('❌ No current player ID');
      return;
    }
    
    if (!isConnected) {
      console.error('❌ Not connected to WebSocket');
      alert('No estás conectado al servidor. Recarga la página.');
      return;
    }
    
    console.log('✅ Sending move:', { matchId: currentMatch._id, playerId: currentPlayerId, move });
    sendMove(currentMatch._id, currentPlayerId, move);
  };

  const handleLoadSummary = async () => {
    if (!currentMatch) return;
    
    try {
      const summaryText = await matchApi.getSummary(currentMatch._id);
      setSummary(summaryText);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const calculateScores = (): [number, number] => {
    if (!currentMatch) return [0, 0];
    
    const scores: [number, number] = [0, 0];
    currentMatch.rounds.forEach(round => {
      if (round.winner) {
        const winnerIndex = currentMatch.players.findIndex(
          p => p._id === round.winner
        );
        if (winnerIndex !== -1) {
          scores[winnerIndex]++;
        }
      }
    });
    return scores;
  };

  if (view === 'home') {
    return (
      <div className="app">
        <header className="header">
          <h1>🎮 Game of Drones</h1>
          <p>Piedra, Papel o Tijeras - Edición Drones</p>
        </header>

        <div className="container">
          <div className="section">
            <h2>Crear Nuevo Jugador</h2>
            <div className="input-group">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Nombre del jugador"
                onKeyPress={(e) => e.key === 'Enter' && handleCreatePlayer()}
              />
              <button onClick={handleCreatePlayer} disabled={loading || !newPlayerName.trim()}>
                Crear Jugador
              </button>
            </div>
          </div>

          <div className="section">
            <h2>Seleccionar Jugadores ({selectedPlayers.length}/2)</h2>
            <div className="players-grid">
              {players.map(player => (
                <div
                  key={player._id}
                  className={`player-card ${selectedPlayers.includes(player._id) ? 'selected' : ''}`}
                  onClick={() => handleSelectPlayer(player._id)}
                >
                  <h3>{player.name}</h3>
                  <p>Victorias: {player.wins} | Derrotas: {player.losses}</p>
                </div>
              ))}
            </div>
          </div>

          {selectedPlayers.length === 2 && (
            <button className="start-button" onClick={handleStartMatch} disabled={loading}>
              Iniciar Partida
            </button>
          )}
        </div>
      </div>
    );
  }

  // Game view
  const scores = calculateScores();
  const player1 = currentMatch?.players[0];
  const player2 = currentMatch?.players[1];

  return (
    <div className="app game-view">
      <header className="header">
        <h1>🎮 Game of Drones</h1>
        <div className="connection-status">
          {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
        </div>
      </header>

      <div className="game-container">
        <div className="players-section">
          <div className="player-info">
            <h2>{player1?.name}</h2>
            <div className="score">{scores[0]}</div>
          </div>
          
          <div className="vs">VS</div>
          
          <div className="player-info">
            <h2>{player2?.name}</h2>
            <div className="score">{scores[1]}</div>
          </div>
        </div>

        {!matchEnded ? (
          <div className="moves-section">
            <h3>Selecciona tu jugada:</h3>
            <div className="moves-grid">
              <button className="move-button" onClick={() => handleMove('rock')}>
                <span className="move-icon">✊</span>
                <span>Piedra</span>
              </button>
              <button className="move-button" onClick={() => handleMove('paper')}>
                <span className="move-icon">✋</span>
                <span>Papel</span>
              </button>
              <button className="move-button" onClick={() => handleMove('scissors')}>
                <span className="move-icon">✌️</span>
                <span>Tijeras</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="match-end">
            <h2>🎉 ¡Partida Terminada!</h2>
            <p className="winner-text">
              Ganador: {currentMatch?.players.find(p => p._id === winner)?.name}
            </p>
            <p>Marcador Final: {scores[0]} - {scores[1]}</p>
            
            <button className="summary-button" onClick={handleLoadSummary}>
              Ver Resumen con IA
            </button>
            
            {summary && (
              <div className="summary-box">
                <h3>📝 Resumen:</h3>
                <p>{summary}</p>
              </div>
            )}
            
            <button className="back-button" onClick={() => {
              setView('home');
              setCurrentMatch(null);
              setSelectedPlayers([]);
              setSummary('');
            }}>
              Volver al Inicio
            </button>
          </div>
        )}

        <div className="rounds-section">
          <h3>Rondas Jugadas:</h3>
          <div className="rounds-list">
            {currentMatch?.rounds.map((round, idx) => (
              <div key={idx} className="round-item">
                <span>Ronda {round.round}:</span>
                <span>{round.move1} vs {round.move2}</span>
                <span className="round-winner">
                  {round.winner 
                    ? currentMatch.players.find(p => p._id === round.winner)?.name 
                    : 'Empate'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
