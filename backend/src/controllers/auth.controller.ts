import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { registerUser, loginUser } from '../services/auth.service';
import { RegisterData, LoginData } from '../services/auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const data: RegisterData = req.body;
    
    // Validate input
    if (!data.email || !data.password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (data.password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await registerUser(data);
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        trust_score: user.trust_score,
        total_points: user.total_points,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const data: LoginData = req.body;
    
    if (!data.email || !data.password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { user, token } = await loginUser(data);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        trust_score: user.trust_score,
        total_points: user.total_points,
      },
    });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};

