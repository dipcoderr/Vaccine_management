const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const Slot = require('../models/Slot');
const Hospital = require('../models/Hospital');
const Vaccine = require('../models/Vaccine');
const { protect, admin } = require('../middleware/auth');

// @route   GET /api/slots/search
// @desc    Search slots by city, pincode, name, vaccine, date
// @access  Public
router.get('/search', asyncHandler(async (req, res) => {
  const { query, vaccineId, date } = req.query;

  // 1. Find hospitals matching the query (city, pincode, or name)
  let hospitalIds = [];
  if (query) {
    const regex = new RegExp(query, 'i');
    const hospitals = await Hospital.find({
      $or: [{ city: regex }, { pincode: regex }, { name: regex }]
    });
    hospitalIds = hospitals.map(h => h._id);
  }

  // 2. Build the slot query
  let filter = {};
  if (hospitalIds.length > 0) {
    filter.hospital = { $in: hospitalIds };
  }
  if (date) {
    filter.date = date; // Expecting YYYY-MM-DD
  }

  let slots = [];
  let alternatives = [];

  // 3. Handle vaccine filtering and "Harder Version" logic
  if (vaccineId) {
    // Check if requested vaccine is available
    filter.vaccine = vaccineId;
    slots = await Slot.find(filter)
      .populate('hospital')
      .populate('vaccine');

    // Check if all found slots for this vaccine are out of stock
    const isOutOfStock = slots.length === 0 || slots.every(s => (s.capacity - s.booked) <= 0);

    // If out of stock, find alternatives
    if (isOutOfStock) {
      const altFilter = { ...filter, vaccine: { $ne: vaccineId } };
      alternatives = await Slot.find(altFilter)
        .populate('hospital')
        .populate('vaccine');
        
      // Filter alternatives to only show ones in stock
      alternatives = alternatives.filter(s => (s.capacity - s.booked) > 0);
    }
  } else {
    // General search without specific vaccine
    slots = await Slot.find(filter)
      .populate('hospital')
      .populate('vaccine');
  }

  res.json({ slots, alternatives });
}));

// @route   GET /api/slots/admin
// @desc    Get all slots for the admin's hospital
// @access  Private/Admin
router.get('/admin', protect, admin, asyncHandler(async (req, res) => {
  const slots = await Slot.find({})
    .populate('vaccine')
    .populate('hospital')
    .sort({ date: 1 });
  res.json(slots);
}));

// @route   POST /api/slots
// @desc    Create a new slot (daily capacity)
// @access  Private/Admin
router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const { hospitalId, vaccineId, date, price, capacity } = req.body;
  
  const slotExists = await Slot.findOne({
    hospital: hospitalId || req.user.hospital,
    vaccine: vaccineId,
    date
  });

  if (slotExists) {
    res.status(400);
    throw new Error('Slot already exists for this date and vaccine');
  }

  const slot = await Slot.create({
    hospital: hospitalId || req.user.hospital,
    vaccine: vaccineId,
    date,
    price,
    capacity
  });

  res.status(201).json(slot);
}));

// @route   PUT /api/slots/:id
// @desc    Update a slot
// @access  Private/Admin
router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const slot = await Slot.findById(req.params.id);

  if (!slot) {
    res.status(404);
    throw new Error('Slot not found');
  }

  // Allow admin to update any slot
  // Removed restriction: if (slot.hospital.toString() !== req.user.hospital.toString())

  slot.capacity = req.body.capacity || slot.capacity;
  slot.price = req.body.price || slot.price;

  const updatedSlot = await slot.save();
  res.json(updatedSlot);
}));

module.exports = router;
