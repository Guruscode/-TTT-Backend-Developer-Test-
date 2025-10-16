import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import Account from '../models/Account';

interface AuthRequest extends Request {
  user?: { userId: string; role: string };
}

interface TransferBody {
  toAccount: string;
  amount: number;
}

const transfer = [
  body('toAccount').notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { toAccount, amount } = req.body as TransferBody;
      const fromAccount = await Account.findOne({ userId: req.user!.userId });
      const toAccountDoc = await Account.findOne({ accountNumber: toAccount });

      if (!fromAccount || !toAccountDoc) {
        res.status(404).json({ error: 'Account not found' });
        return;
      }

      if (fromAccount.balance < amount) {
        res.status(400).json({ error: 'Insufficient funds' });
        return;
      }

      fromAccount.balance -= amount;
      toAccountDoc.balance += amount;

      await fromAccount.save();
      await toAccountDoc.save();

      res.json({ message: 'Transfer successful', balance: fromAccount.balance });
    } catch (error) {
      next(error);
    }
  },
];

const getAllAccounts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (error) {
    next(error);
  }
};

export { transfer, getAllAccounts };