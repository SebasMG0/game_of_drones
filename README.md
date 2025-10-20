# Game of Drones API

## Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd game_of_drones
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Editar el archivo `.env` con tus configuraciones:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/game_of_drones
```

## ⚙️ Configuración

### MongoDB Local

Si usas MongoDB localmente, asegúrate de que esté corriendo:
```bash
# En Linux/Mac
sudo systemctl start mongod

# O usando Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```
# O usando Docker compose
```bash
docker compose up
```

## 🏃 Ejecución

### Modo Desarrollo
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

## 📡 API Endpoints

### Players

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/players` | Crear un nuevo jugador |
| GET | `/api/players` | Listar todos los jugadores |
| GET | `/api/players/:id` | Obtener jugador por ID |
| GET | `/api/players/:id/stats` | Obtener estadísticas del jugador |
| GET | `/api/players/leaderboard` | Obtener tabla de clasificación |

### Matches

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/matches` | Crear una nueva partida |
| GET | `/api/matches` | Listar todas las partidas |
| GET | `/api/matches/:id` | Obtener partida por ID |
| POST | `/api/matches/:id/move` | Registrar movimiento de un jugador |
| GET | `/api/matches/player/:playerId` | Obtener partidas de un jugador |

### LLM

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/summary/:matchId` | Obtener resumen de una partida |

## 🧪 Testing

### Ejecutar Tests
```bash
# Ejecutar todos los tests
npm test

# Ver cobertura de código
npm test -- --coverage
```
