import express from 'express';
import {
  getUsers,
  deleteUser,
  getOrders,
  updateOrderToDelivered,
  getStats
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { admin } from '../middleware/admin.js';

const router = express.Router();

router.route('/users').get(protect, admin, getUsers);
router.route('/users/:id').delete(protect, admin, deleteUser);

router.route('/orders').get(protect, admin, getOrders);
router.route('/orders/:id/deliver').put(protect, admin, updateOrderToDelivered);

router.route('/stats').get(protect, admin, getStats);

export default router;
