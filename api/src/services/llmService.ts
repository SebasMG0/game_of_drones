import { GoogleGenerativeAI } from '@google/generative-ai';
import { IMatch } from '../models/Match';
import { logger } from '../utils/logger';

export class LLMService {
  private genAI: GoogleGenerativeAI | null;
  private model: any;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      logger.info('Google AI (Gemini) configured');
    } else {
      this.genAI = null;
      this.model = null;
      logger.warn('Google AI API key not configured. LLM features will be disabled.');
    }
  }

  async generateMatchSummary(match: IMatch): Promise<string> {
    if (!this.model) {
      return this.generateFallbackSummary(match);
    }

    try {
      const player1 = match.players[0] as any;
      const player2 = match.players[1] as any;
      const scores = this.calculateScores(match);
      
      const prompt = `Eres un comentarista deportivo emocionante. Genera un resumen natural y emocionante de esta partida de piedra, papel o tijeras:

Jugadores:
- ${player1.name} vs ${player2.name}

Resultado:
- ${player1.name}: ${scores[0]} rondas ganadas
- ${player2.name}: ${scores[1]} rondas ganadas
- Estado: ${match.status === 'finished' ? 'Finalizada' : 'En progreso'}
${match.winner ? `- Ganador: ${(match.players.find((p: any) => p._id.toString() === match.winner?.toString()) as any)?.name}` : ''}

Rondas jugadas:
${match.rounds.map((round, idx) => {
  const winnerName = round.winner 
    ? (match.players.find((p: any) => p._id.toString() === round.winner) as any)?.name 
    : 'Empate';
  return `Ronda ${idx + 1}: ${round.move1} vs ${round.move2} - Ganador: ${winnerName}`;
}).join('\n')}

Genera un resumen en español de máximo 2-3 oraciones que sea emocionante y capture la esencia de la partida.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return text || this.generateFallbackSummary(match);
    } catch (error) {
      logger.error('Error generating LLM summary', error);
      return this.generateFallbackSummary(match);
    }
  }

  /**
   * Fallback summary when OpenAI is not available
   */
  private generateFallbackSummary(match: IMatch): string {
    const player1 = match.players[0] as any;
    const player2 = match.players[1] as any;
    const scores = this.calculateScores(match);

    if (match.status === 'playing') {
      return `La partida entre ${player1.name} y ${player2.name} está en progreso. Marcador actual: ${scores[0]}-${scores[1]}.`;
    }

    const winner = match.players.find((p: any) => p._id.toString() === match.winner?.toString()) as any;
    const loser = match.players.find((p: any) => p._id.toString() !== match.winner?.toString()) as any;
    
    const scoreDiff = Math.abs(scores[0] - scores[1]);
    const intensity = scoreDiff <= 1 ? 'muy reñida' : scoreDiff === 2 ? 'emocionante' : 'dominante';

    return `${winner?.name} venció a ${loser?.name} con un marcador de ${Math.max(...scores)}-${Math.min(...scores)} en una partida ${intensity}. ¡Felicidades al ganador!`;
  }

  /**
   * Calculate scores from match rounds
   */
  private calculateScores(match: IMatch): [number, number] {
    const scores: [number, number] = [0, 0];
    
    for (const round of match.rounds) {
      if (round.winner) {
        const winnerIndex = match.players.findIndex(
          (p) => p._id.toString() === round.winner
        );
        if (winnerIndex !== -1) {
          scores[winnerIndex]++;
        }
      }
    }

    return scores;
  }

  /**
   * Check if LLM service is available
   */
  isAvailable(): boolean {
    return this.model !== null;
  }
}
