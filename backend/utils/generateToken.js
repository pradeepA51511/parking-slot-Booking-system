import jwt from 'jsonwebtoken';
import { jwtSecret } from './jwtSecret.js';

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, jwtSecret(), {
    expiresIn: '30d'
  });
};

export default generateToken;

