// src/pages/Login.jsx
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

export default function Login() {
  const { register, login } = useContext(AuthContext);
  const [isRegister, setIsRegister] = useState(true);
  const [alias, setAlias] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const res = isRegister 
      ? await register(alias, phone, password)
      : await login(alias, password);

    if (res.success) {
      navigate('/lobby');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="bg-white text-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-6 text-casino-base">
           Bingo Online
        </h2>
        
        {error && <p className="bg-red-100 text-red-600 p-2 rounded mb-4 text-center text-sm">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-casino-light outline-none text-gray-700"
            placeholder="Alias (Ej: ReyDelBingo)" 
            value={alias} onChange={e => setAlias(e.target.value)} required
          />
          {isRegister && (
            <input 
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-casino-light outline-none text-gray-700"
              placeholder="Celular (Ej: 3001234567)" 
              value={phone} onChange={e => setPhone(e.target.value)} required
            />
          )}
          <input 
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-casino-light outline-none text-gray-700"
            type="password" placeholder="Contraseña" 
            value={password} onChange={e => setPassword(e.target.value)} required
          />
          
          <button className="w-full bg-casino-base text-white p-3 rounded-lg font-bold hover:bg-casino-dark transition">
            {isRegister ? 'Registrarse' : 'Entrar'}
          </button>
        </form>

        <button 
          onClick={() => { setIsRegister(!isRegister); setError(''); }}
          className="w-full mt-4 text-casino-light font-semibold hover:underline text-sm"
        >
          {isRegister ? '¿Ya tienes cuenta? Inicia Sesión' : '¿No tienes cuenta? Regístrate'}
        </button>
      </div>
    </div>
  );
}