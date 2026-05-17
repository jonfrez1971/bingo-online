import { query } from '../config/database.js';

export const createUser = async (alias, phone, password) => {
  const result = await query(
    'INSERT INTO users (alias, phone, password_hash, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, alias, phone, created_at',
    [alias, phone, password]
  );
  return result.rows[0];
};

export const findUserByAlias = async (alias) => {
  const result = await query('SELECT * FROM users WHERE alias = $1', [alias]);
  return result.rows[0];
};

export const findUserByPhone = async (phone) => {
  const result = await query('SELECT * FROM users WHERE phone = $1', [phone]);
  return result.rows[0];
};

export const findUserById = async (id) => {
  const result = await query('SELECT id, alias, phone, created_at FROM users WHERE id = $1', [id]);
  return result.rows[0];
};