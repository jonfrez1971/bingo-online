// src/pages/Lobby.jsx
import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Lobby() {
  const { user, socket } = useContext(AuthContext);
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();

  const createRoom = async () => {
    try {
      const { data } = await axios.post(`${API_URL}/api/game/create`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      navigate(`/game/${data.roomId}`);
    } catch (error) {
      alert('Error creando sala');
    }
  };

  const joinRoom = (roomId) => {
    navigate(`/game/${roomId}`);
  };

  return (
    <div className="min-h-screen p-6 flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-8 text-white">👋 Hola, {user?.alias}</h1>
      
      <div className="grid gap-6 md:grid-cols-2 w-full max-w-4xl">
        <button 
          onClick={createRoom}
          className="bg-gradient-to-r from-green-500 to-green-700 p-6 rounded-2xl shadow-lg text-white text-xl font-bold hover:scale-105 transition"
        >
          ✨ Crear Nueva Sala
        </button>

        <button 
          onClick={() => joinRoom('public')}
          className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-2xl shadow-lg text-white text-xl font-bold hover:scale-105 transition"
        >
          🌍 Entrar a Sala Pública
        </button>
      </div>
    </div>
  );
}