import express from 'express';
import {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  payEscrow,
  releaseEscrow,
  refundEscrow,
  generateActivationToken,
  activateDevice,
} from '../controllers/bookingController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Booking management routes
router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/owner-requests', protect, authorizeRoles('owner', 'admin'), getOwnerBookings);

// Escrow transaction routes
router.put('/:id/pay', protect, payEscrow);
router.put('/:id/release', protect, releaseEscrow);
router.put('/:id/refund', protect, refundEscrow);

// IoT Token & Machine Activation routes
router.post('/:id/generate-token', protect, generateActivationToken);
router.post('/:id/activate-device', protect, activateDevice);

export default router;