const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const Hospital = require('../models/Hospital');
const { protect, admin } = require('../middleware/auth');

// @route   GET /api/hospitals
// @desc    Get all hospitals
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  const hospitals = await Hospital.find({});
  res.json(hospitals);
}));

// @route   PUT /api/hospitals/mine
// @desc    Update admin's hospital
// @access  Private/Admin
router.put('/mine', protect, admin, asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.user.hospital);

  if (hospital) {
    hospital.name = req.body.name || hospital.name;
    hospital.city = req.body.city || hospital.city;
    hospital.pincode = req.body.pincode || hospital.pincode;

    const updatedHospital = await hospital.save();
    res.json(updatedHospital);
  } else {
    res.status(404);
    throw new Error('Hospital not found');
  }
}));

module.exports = router;
