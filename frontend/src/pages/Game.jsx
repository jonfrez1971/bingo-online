// src/pages/Game.jsx
import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

export default function Game() {
  const { roomId } = useParams();
  const { user, socket } = useContext(AuthContext);
  const navigate = useNavigate();

  const [gameState, setGameState] = useState('waiting');
  const [room, setRoom] = useState({ players: [], jackpot: 10000 });
  const [myCard, setMyCard] = useState({ numbers: [], matched: 0 });
  const [drawnNumbers, setDrawnNumbers] = useState([]);
  const [lastBall, setLastBall] = useState(null);
  const [winner, setWinner] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join_room', { 
      roomId, 
      userId: user?.id, 
      alias: user?.alias,
      token: localStorage.getItem('token') 
    });

    socket.on('joined_room', ({ room, player }) => {
      setRoom(room);
      setMyCard({ numbers: player.numbers, matched: player.matched });
    });

    socket.on('player_joined', ({ player, playerCount }) => {
      setRoom(prev => ({ ...prev, players: [...prev.players, player], playerCount }));
    });

    socket.on('game_starting', ({ candidates, countdown }) => {
      setCandidates(candidates);
      setCountdown(countdown);
      setGameState('starting');
      
      let counter = countdown;
      const interval = setInterval(() => {
        counter--;
        setCountdown(counter);
        if (counter <= 0) {
          clearInterval(interval);
          setGameState('playing');
        }
      }, 1000);
    });

    socket.on('game_started', () => {
      setGameState('playing');
    });

    socket.on('number_drawn', ({ number, winner: newWinner, totalDrawn }) => {
      setLastBall(number);
      setDrawnNumbers(prev => [...prev, number]);
      
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(number.toString());
        utter.lang = 'es-ES';
        speechSynthesis.speak(utter);
      }

      if (myCard.numbers.includes(number)) {
        const newMatched = myCard.matched + 1;
        setMyCard(prev => ({ ...prev, matched: newMatched }));
      }

      if (newWinner) {
        setWinner(newWinner);
        setGameState('ended');
      }
    });

    socket.on('game_ended', ({ winner, jackpot, isJackpot }) => {
      setWinner(winner);
      setGameState('ended');
    });

    return () => {
      socket.off('joined_room');
      socket.off('player_joined');
      socket.off('game_starting');
      socket.off('number_drawn');
    };
  }, [socket, roomId, user]);

  const handleStart = () => {
    socket.emit('start_game', { roomId });
  };

  const handleDraw = () => {
    socket.emit('draw_number', { roomId });
  };

  const handleReset = () => {
    socket.emit('reset_game', { roomId });
  };

  const handleBack = () => navigate('/lobby');

  return (
    <div className="min-h-screen p-2 overflow-hidden">
      <div className="flex justify-between items-center mb-4 bg-white/10 p-2 rounded-xl">
        <div className="text-white font-bold">Sala: {roomId}</div>
        <div className="bg-yellow-500 text-black px-3 py-1 rounded-lg font-bold">💰 ${room.jackpot}</div>
        <button onClick={handleBack} className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm">🚪 Salir</button>
      </div>

      <div className="flex gap-4 h-[calc(100vh-80px)]">
        <div className="w-72 flex flex-col gap-3">
          <div className="bg-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-black ${lastBall ? 'bg-gradient-to-br from-yellow-300 to-orange-500 text-gray-900 animate-bounce' : 'bg-white/20 text-white/50 border-2 border-dashed'}`}>
              {lastBall || '?'}
            </div>
            <p className="mt-2 text-sm text-white/80">Última Bola</p>
          </div>

          <div className="flex flex-col gap-2">
            {gameState === 'waiting' && user?.alias === room.players[0]?.alias && (
              <button onClick={handleStart} className="bg-purple-600 hover:bg-purple-700 py-2 rounded-lg font-bold">▶ Iniciar</button>
            )}
            {gameState === 'playing' && (
              <button onClick={handleDraw} className="bg-green-500 hover:bg-green-600 py-2 rounded-lg font-bold">🎱 Sacar Bola</button>
            )}
            <button onClick={handleReset} className="bg-white/20 hover:bg-white/30 py-2 rounded-lg text-sm">🔄 Reiniciar</button>
          </div>

          <div className="flex-1 bg-black/20 rounded-xl p-2 overflow-hidden flex flex-col">
            <h3 className="text-xs text-center mb-1 text-white/70">Números (1-90)</h3>
            <div className="grid grid-cols-10 gap-0.5 h-full">
              {Array.from({ length: 90 }, (_, i) => i + 1).map(n => (
                <div 
                  key={n} 
                  className={`flex items-center justify-center rounded text-[0.6rem] font-bold transition-all ${drawnNumbers.includes(n) ? 'bg-purple-500 text-white shadow-[0_0_5px_rgba(168,85,247,0.8)]' : 'bg-white/10 text-white/40'}`}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white/5 rounded-2xl p-4 overflow-y-auto">
          <div className="grid grid-cols-5 gap-3">
            {room.players.map((p, idx) => {
              const isMe = p.userId === user?.id;
              const isCand = p.isCandidate;
              const isWin = p.isWinner;
              
              return (
                <div key={idx} className={`p-3 rounded-xl text-gray-800 shadow-sm flex flex-col items-center gap-1 border-2 ${isWin ? 'border-yellow-500 bg-yellow-50' : 'border-transparent bg-white/90'}`}>
                  <div className="w-full flex justify-between items-center">
                    <span className="font-bold text-purple-700 text-sm truncate w-20">{p.alias}</span>
                    {isCand && <span className="text-lg">👑</span>}
                  </div>
                  
                  <div className="flex gap-1 flex-wrap justify-center">
                    {p.numbers.map(n => (
                      <span key={n} className={`w-6 h-6 rounded-full text-[0.6rem] flex items-center justify-center font-bold ${drawnNumbers.includes(n) ? 'bg-green-500 text-white' : 'bg-purple-100 text-purple-700'}`}>
                        {n}
                      </span>
                    ))}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                    <div className="bg-pink-500 h-1.5 rounded-full transition-all" style={{ width: `${(p.matched / 5) * 100}%` }}></div>
                  </div>
                  <span className="text-xs font-bold">{p.matched}/5</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {winner && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl text-center max-w-md w-full animate-bounce-in">
            <h2 className="text-3xl font-bold text-purple-700 mb-2">🎉 ¡BINGO!</h2>
            <p className="text-xl mb-4">{winner.alias} ha ganado!</p>
            <div className="bg-yellow-100 p-4 rounded-xl mb-4">
              <p className="text-2xl font-black text-yellow-600">${room.jackpot}</p>
            </div>
            <button onClick={handleBack} className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold">Volver al Lobby</button>
          </div>
        </div>
      )}
    </div>
  );
}