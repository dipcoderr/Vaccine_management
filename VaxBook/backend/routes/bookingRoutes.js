const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const { protect, admin } = require('../middleware/auth');

// @route   POST /api/bookings
// @desc    Book a slot
// @access  Private
router.post('/', protect, asyncHandler(async (req, res) => {
  const { slotId } = req.body;

  try {
    const slot = await Slot.findById(slotId);

    if (!slot) {
      throw new Error('Slot not found');
    }

    if (slot.capacity - slot.booked <= 0) {
      throw new Error('No slots available for this date');
    }

    // Check if user already booked this exact slot
    const existingBooking = await Booking.findOne({
      user: req.user._id,
      slot: slotId,
      status: 'Confirmed'
    });

    if (existingBooking) {
      throw new Error('You have already booked this slot');
    }

    // Increment booked count
    slot.booked += 1;
    await slot.save();

    // Create booking (price locked at current slot price)
    const booking = await Booking.create({
      user: req.user._id,
      slot: slotId,
      pricePaid: slot.price,
      status: 'Confirmed'
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(400);
    throw error;
  }
}));

// @route   GET /api/bookings/mybookings
// @desc    Get logged in user bookings
// @access  Private
router.get('/mybookings', protect, asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate({
      path: 'slot',
      populate: [
        { path: 'hospital', select: 'name city pincode' },
        { path: 'vaccine', select: 'name' }
      ]
    })
    .sort({ createdAt: -1 });

  res.json(bookings);
}));

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/:id/cancel', protect, asyncHandler(async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      throw new Error('Not authorized');
    }

    if (booking.status === 'Cancelled') {
      throw new Error('Booking already cancelled');
    }

    booking.status = 'Cancelled';
    await booking.save();

    // Decrement slot booked count
    const slot = await Slot.findById(booking.slot);
    if (slot) {
      slot.booked -= 1;
      await slot.save();
    }

    res.json(booking);
  } catch (error) {
    res.status(400);
    throw error;
  }
}));

// @route   GET /api/bookings/admin
// @desc    Get all bookings
// @access  Private/Admin
router.get('/admin', protect, admin, asyncHandler(async (req, res) => {
  const bookings = await Booking.find({})
    .populate('user', 'name email')
    .populate({
      path: 'slot',
      populate: [
        { path: 'vaccine', select: 'name' },
        { path: 'hospital', select: 'name' }
      ]
    })
    .sort({ createdAt: -1 });

  res.json(bookings);
}));

module.exports = router;
