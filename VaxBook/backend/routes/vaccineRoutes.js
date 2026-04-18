const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const Vaccine = require('../models/Vaccine');
const { protect, admin } = require('../middleware/auth');

// @route   GET /api/vaccines
// @desc    Get all master vaccines
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  const vaccines = await Vaccine.find({});
  res.json(vaccines);
}));

// @route   POST /api/vaccines
// @desc    Create a new master vaccine
// @access  Private/Admin
router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  
  const vaccineExists = await Vaccine.findOne({ name });

  if (vaccineExists) {
    res.status(400);
    throw new Error('Vaccine already exists');
  }

  const vaccine = await Vaccine.create({
    name,
    description
  });

  res.status(201).json(vaccine);
}));

module.exports = router;
