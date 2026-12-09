import Booking from '../models/Booking.js';
import Equipment from '../models/Equipment.js';

// @desc    Create new booking
// @route   POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const { equipmentId, startDate, endDate } = req.body;

    const equipment = await Equipment.findById(equipmentId);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (!equipment.isAvailable) {
      return res.status(400).json({ message: 'Equipment is currently unavailable' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (totalDays <= 0) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const totalAmount = totalDays * equipment.pricePerDay;

    const booking = await Booking.create({
      renter: req.user._id,
      equipment: equipment._id,
      owner: equipment.owner,
      startDate,
      endDate,
      totalDays,
      totalAmount,
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's bookings (Renter dashboard)
// @route   GET /api/bookings/my-bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ renter: req.user._id })
      .populate('equipment', 'title category pricePerDay images')
      .populate('owner', 'name phone');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get owner's received booking requests
// @route   GET /api/bookings/owner-requests
export const getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('equipment', 'title category pricePerDay')
      .populate('renter', 'name phone location');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Simulate Escrow Payment (Farmer pays into Escrow)
// @route   PUT /api/bookings/:id/pay
export const payEscrow = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.renter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized action' });
    }

    booking.paymentStatus = 'held_in_escrow';
    booking.status = 'confirmed';
    await booking.save();

    res.status(200).json({
      message: 'Payment held safely in Escrow. Owner can now release equipment.',
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Release Escrow funds to Owner
// @route   PUT /api/bookings/:id/release
export const releaseEscrow = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.paymentStatus !== 'held_in_escrow') {
      return res.status(400).json({ message: 'Funds are not currently in escrow' });
    }

    booking.paymentStatus = 'released_to_owner';
    booking.status = 'completed';
    await booking.save();

    res.status(200).json({
      message: 'Escrow payment released to equipment owner successfully!',
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Raise Dispute / Cancel & Refund
// @route   PUT /api/bookings/:id/refund
// @desc    Raise Dispute / Cancel & Refund with Live Socket Alert
// @route   PUT /api/bookings/:id/refund
export const refundEscrow = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.paymentStatus = 'refunded';
    booking.status = 'cancelled';
    await booking.save();

    // Real-time dispute alert trigger karna
    const io = req.app.get('socketio');
    if (io) {
      io.to(booking.owner.toString()).emit('disputeAlert', {
        bookingId: booking._id,
        message: '⚠️ A dispute was raised on your booking. Escrow funds refunded.',
        status: 'cancelled',
      });
    }

    res.status(200).json({
      message: 'Booking cancelled, funds refunded, and real-time alert sent.',
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Generate Activation Token (Simulated IoT Key)
// @route   POST /api/bookings/:id/generate-token
export const generateActivationToken = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.paymentStatus !== 'held_in_escrow') {
      return res.status(400).json({ message: 'Payment must be in escrow to generate key' });
    }

    // 6-digit random token generate karna
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    booking.activationToken = token;
    await booking.save();

    res.status(200).json({
      message: 'Activation Token generated successfully',
      activationToken: token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Token & Activate Machine (Simulating IoT Device Unlock)
// @route   POST /api/bookings/:id/activate-device
export const activateDevice = async (req, res) => {
  try {
    const { token } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.activationToken !== token) {
      return res.status(400).json({ message: 'Invalid Activation Token. Machine Locked!' });
    }

    booking.isActivated = true;
    booking.status = 'active';
    await booking.save();

    res.status(200).json({
      message: '🚜 Machine ignition unlocked! Rental period started.',
      isActivated: true,
      status: booking.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};