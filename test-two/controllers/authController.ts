import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import redisClient from '../config/redis';

interface AuthRequest extends Request {
  user?: { userId: string; role: string };
}

interface SignUpBody {
  username: string;
  password: string;
  role?: 'user' | 'admin';
}

interface SignInBody {
  username: string;
  password: string;
}

interface RefreshTokenBody {
  refreshToken: string;
}

const signup = [
  body('username').notEmpty().trim(),
  body('password').isLength({ min: 6 }),
  async (req: Request<{}, {}, SignUpBody>, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { username, password, role } = req.body;
      const user = new User({ username, password, role: role || 'user' });
      await user.save();
      res.status(201).json({ message: 'User created' });
    } catch (error) {
      next(error);
    }
  },
];

const signin = [
  body('username').notEmpty().trim(),
  body('password').notEmpty(),
  async (req: Request<{}, {}, SignInBody>, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { username, password } = req.body;
      const user = await User.findOne({ username });
      if (!user || !(await user.comparePassword(password))) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const accessToken = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: '15m' }
      );
      const refreshToken = jwt.sign(
        { userId: user._id },
        process.env.REFRESH_TOKEN_SECRET!,
        { expiresIn: '7d' }
      );

      await redisClient.setEx(`refresh:${user._id}`, 7 * 24 * 60 * 60, refreshToken);

      res.json({ accessToken, refreshToken });
    } catch (error) {
      next(error);
    }
  },
];

const refreshToken = async (req: Request<{}, {}, RefreshTokenBody>, res: Response, next: NextFunction): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'No refresh token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!) as { userId: string };
    const storedToken = await redisClient.get(`refresh:${decoded.userId}`);
    if (storedToken !== refreshToken) {
      res.status(401).json({ error: 'Invalid refresh token' });
      return;
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );

    res.json({ accessToken });
  } catch (error) {
    next(error);
  }
};

export { signup, signin, refreshToken };