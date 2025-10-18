/**
 * Configuración de variables de entorno
 * Centraliza y valida todas las variables de entorno
 */

interface EnvConfig {
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  MONGODB_URI: string;
  OPENAI_API_KEY?: string;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const getOptionalEnvVar = (key: string): string | undefined => {
  return process.env[key];
};

export const env: EnvConfig = {
  PORT: parseInt(getEnvVar('PORT', '3000'), 10),
  NODE_ENV: (getEnvVar('NODE_ENV', 'development') as EnvConfig['NODE_ENV']),
  MONGODB_URI: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/game_of_drones'),
  OPENAI_API_KEY: getOptionalEnvVar('OPENAI_API_KEY'),
};
