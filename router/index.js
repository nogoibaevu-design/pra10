import { Router } from 'express';
import UserController from '../controllers/user-controller.js';
import MessageController from '../controllers/message-controller.js';
import authMiddleware from '../middlewares/auth-middleware.js';

const router = new Router();

router.post('/registration', UserController.registration);
router.post('/login', UserController.login);
router.get('/users', authMiddleware, UserController.getUsers);
router.get('/messages/:userId', authMiddleware, MessageController.getMessages);

export default router;