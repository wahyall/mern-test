import express from 'express';
import {
  getAllEmails,
  getEmailById,
  createEmail,
  updateEmail,
  deleteEmail,
  sendEmail,
} from '../controllers/emailController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllEmails);
router.get('/:id', getEmailById);
router.post('/', createEmail);
router.put('/:id', updateEmail);
router.delete('/:id', deleteEmail);
router.post('/:id/send', sendEmail);

export default router;
