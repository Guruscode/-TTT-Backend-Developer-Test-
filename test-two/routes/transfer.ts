import { Router } from 'express';
import { transfer, getAllAccounts } from '../controllers/transferController';
import authMiddleware from '../middleware/auth';

const router: Router = Router();

router.post('/', authMiddleware(['user', 'admin']), transfer);
router.get('/all', authMiddleware(['admin']), getAllAccounts);

export default router;