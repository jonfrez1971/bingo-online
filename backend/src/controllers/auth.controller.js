import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findUserByAlias, findUserByPhone, findUserById } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export const register = async (req, res) => {
  try {
    const { alias, phone, password } = req.body;

    if (!alias || !phone || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const existingAlias = await findUserByAlias(alias);
    if (existingAlias) {
      return res.status(409).json({ error: 'El alias ya está en uso' });
    }

    const existingPhone = await findUserByPhone(phone);
    if (existingPhone) {
      return res.status(409).json({ error: 'El número de celular ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser(alias, phone, hashedPassword);

    const token = jwt.sign({ userId: user.id, alias: user.alias }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      user: { id: user.id, alias: user.alias, phone: user.phone },
      token
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const login = async (req, res) => {
  try {
    const { alias, password } = req.body;

    if (!alias || !password) {
      return res.status(400).json({ error: 'Alias y contraseña son requeridos' });
    }

    const user = await findUserByAlias(alias);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ userId: user.id, alias: user.alias }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      user: { id: user.id, alias: user.alias, phone: user.phone },
      token
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};