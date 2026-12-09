import express from 'express';
import {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
} from '../controllers/equipmentController.js';
import Equipment from '../models/Equipment.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getAllEquipment)
  .post(protect, authorizeRoles('owner', 'admin'), createEquipment);

router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment || !comment.trim()) {
      return res
        .status(400)
        .json({ message: 'Please provide both star rating and feedback comment.' });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found.' });
    }

    if (!Array.isArray(equipment.reviews)) {
      equipment.reviews = [];
    }

    const existingIndex = equipment.reviews.findIndex(
      (r) => r.user && r.user.toString() === req.user._id.toString()
    );

    if (existingIndex > -1) {
      equipment.reviews[existingIndex].rating = Number(rating);
      equipment.reviews[existingIndex].comment = comment.trim();
      equipment.reviews[existingIndex].name =
        req.user.name || equipment.reviews[existingIndex].name || 'Farmer';
    } else {
      equipment.reviews.push({
        user: req.user._id,
        name: req.user.name || 'Farmer',
        rating: Number(rating),
        comment: comment.trim(),
      });
    }

    equipment.numReviews = equipment.reviews.length;
    equipment.averageRating = Number(
      (
        equipment.reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
        equipment.reviews.length
      ).toFixed(1)
    );

    await equipment.save();

    return res.status(201).json({
      message: 'Feedback submitted successfully!',
      reviews: equipment.reviews,
      averageRating: equipment.averageRating,
      numReviews: equipment.numReviews,
    });
  } catch (err) {
    console.error('Error submitting review:', err);
    return res.status(500).json({ message: 'Server error while saving feedback.' });
  }
});

router
  .route('/:id')
  .get(getEquipmentById)
  .put(protect, authorizeRoles('owner', 'admin'), updateEquipment)
  .delete(protect, authorizeRoles('owner', 'admin'), deleteEquipment);

export default router;