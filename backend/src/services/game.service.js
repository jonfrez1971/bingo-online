export class GameService {
  constructor() {
    this.rooms = new Map();
    this.userSockets = new Map();
  }

  createRoom(roomId) {
    const room = {
      id: roomId,
      players: [],
      drawnNumbers: [],
      availableNumbers: Array.from({ length: 90 }, (_, i) => i + 1),
      jackpot: 10000,
      status: 'waiting',
      candidates: [],
      createdAt: Date.now()
    };
    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  addPlayerToRoom(roomId, userId, alias) {
    const room = this.getRoom(roomId);
    if (!room) return null;

    if (room.players.length >= 30) {
      return { error: 'Sala llena' };
    }

    const existingPlayer = room.players.find(p => p.userId === userId);
    if (existingPlayer) {
      return existingPlayer;
    }

    const player = {
      userId,
      alias,
      numbers: this.generateNumbers(),
      matched: 0,
      isWinner: false,
      isCandidate: false
    };

    room.players.push(player);
    return player;
  }

  generateNumbers() {
    const numbers = new Set();
    while (numbers.size < 5) {
      numbers.add(Math.floor(Math.random() * 90) + 1);
    }
    return Array.from(numbers).sort((a, b) => a - b);
  }

  selectCandidates(roomId) {
    const room = this.getRoom(roomId);
    if (!room || room.players.length < 2) return [];

    const shuffled = [...room.players].sort(() => Math.random() - 0.5);
    const candidates = shuffled.slice(0, 2);
    candidates.forEach(c => c.isCandidate = true);
    room.candidates = candidates.map(c => ({ userId: c.userId, alias: c.alias }));
    
    return candidates;
  }

  drawNumber(roomId) {
    const room = this.getRoom(roomId);
    if (!room || room.availableNumbers.length === 0) return null;

    const idx = Math.floor(Math.random() * room.availableNumbers.length);
    const number = room.availableNumbers.splice(idx, 1)[0];
    room.drawnNumbers.push(number);

    let winner = null;
    room.players.forEach(player => {
      if (player.numbers.includes(number) && !player.isWinner) {
        player.matched++;
        if (player.matched >= 5) {
          player.isWinner = true;
          winner = player;
        }
      }
    });

    return { number, winner, totalDrawn: room.drawnNumbers.length };
  }

  resetGame(roomId) {
    const room = this.getRoom(roomId);
    if (room) {
      room.drawnNumbers = [];
      room.availableNumbers = Array.from({ length: 90 }, (_, i) => i + 1);
      room.status = 'waiting';
      room.players.forEach(p => {
        p.matched = 0;
        p.isWinner = false;
        p.isCandidate = false;
        p.numbers = this.generateNumbers();
      });
    }
    return room;
  }
}

export const gameService = new GameService();