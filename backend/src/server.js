import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkConnection, initDB } from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import gameRoutes from './routes/game.routes.js';
import { gameService } from './services/game.service.js'

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Dynamic CORS configuration that allows any origin while supporting credentials
const corsOptions = {
  origin: (origin, callback) => {
    // Allows requests from anywhere
    callback(null, true);
  },
  credentials: true
};

const io = new Server(httpServer, {
  cors: corsOptions
});

// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Socket.io
io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);

  socket.on('join_room', async ({ roomId, userId, alias, token }) => {
    try {
      socket.join(roomId);
      const player = gameService.addPlayerToRoom(roomId, userId, alias);
      
      if (player && !player.error) {
        socket.emit('joined_room', { room: gameService.getRoom(roomId), player });
        socket.to(roomId).emit('player_joined', { player, playerCount: gameService.getRoom(roomId).players.length });
      } else {
        socket.emit('error', { message: player?.error || 'No se pudo unir a la sala' });
      }
    } catch (error) {
      console.error('Error joining room:', error);
      socket.emit('error', { message: 'Error al unirse a la sala' });
    }
  });

  socket.on('start_game', async ({ roomId }) => {
    const room = gameService.getRoom(roomId);
    if (room && room.players.length >= 2) {
      const candidates = gameService.selectCandidates(roomId);
      room.status = 'starting';
      io.to(roomId).emit('game_starting', { candidates, countdown: 3 });
      
      // Countdown
      for (let i = 3; i > 0; i--) {
        await new Promise(r => setTimeout(r, 1000));
        io.to(roomId).emit('countdown', { seconds: i });
      }
      
      room.status = 'playing';
      io.to(roomId).emit('game_started');
    }
  });

  socket.on('draw_number', ({ roomId }) => {
    const result = gameService.drawNumber(roomId);
    if (result) {
      io.to(roomId).emit('number_drawn', result);
      
      if (result.winner) {
        const room = gameService.getRoom(roomId);
        const isJackpot = result.winner.isCandidate;
        io.to(roomId).emit('game_ended', { 
          winner: result.winner, 
          jackpot: isJackpot ? room.jackpot : 0,
          isJackpot 
        });
      } else if (result.totalDrawn >= 90) {
        io.to(roomId).emit('game_ended', { winner: null });
      }
    }
  });

  socket.on('reset_game', ({ roomId }) => {
    const room = gameService.resetGame(roomId);
    io.to(roomId).emit('game_reset', { room });
  });

  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3001;

const startServer = async () => {
  const dbConnected = await checkConnection();
  if (!dbConnected) {
    console.error('No se puede conectar a la base de datos');
    process.exit(1);
  }

  await initDB();

  httpServer.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  });
};

startServer();