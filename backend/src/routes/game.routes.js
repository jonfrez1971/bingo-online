import express from 'express';
import { gameService } from '../services/game.service.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/create', authenticateToken, (req, res) => {
  const roomId = Math.random().toString(36).substring(7);
  const room = gameService.createRoom(roomId);
  res.json({ success: true, roomId });
});

router.get('/rooms', authenticateToken, (req, res) => {
  const rooms = Array.from(gameService.rooms.values()).map(room => ({
    id: room.id,
    playerCount: room.players.length,
    status: room.status,
    jackpot: room.jackpot
  }));
  res.json({ success: true, rooms });
});

export default router;