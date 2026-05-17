import { createContext, useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recover user session on page reload
  useEffect(() => {
    const recoverSession = async () => {
      if (token) {
        try {
          const { data } = await axios.get(`${API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(data.user);
        } catch (error) {
          console.warn('Token expirado, cerrando sesión');
          localStorage.removeItem('token');
          setToken(null);
        }
      }
      setLoading(false);
    };
    recoverSession();
  }, []);

  useEffect(() => {
    if (token) {
      const newSocket = io(API_URL, {
        auth: { token },
        transports: ['websocket']
      });
      
      newSocket.on('connect', () => {
        console.log('Conectado al servidor de Bingo');
      });

      setSocket(newSocket);
      return () => newSocket.close();
    }
  }, [token]);

  const register = async (alias, phone, password) => {
    try {
      const { data } = await axios.post(`${API_URL}/api/auth/register`, { alias, phone, password });
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('token', data.token);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || 'Error en registro' };
    }
  };

  const login = async (alias, password) => {
    try {
      const { data } = await axios.post(`${API_URL}/api/auth/login`, { alias, password });
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('token', data.token);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || 'Error en login' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-2xl font-bold animate-pulse">Cargando...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, socket, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;