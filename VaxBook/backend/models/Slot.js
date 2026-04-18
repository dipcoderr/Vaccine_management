const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  vaccine: { type: mongoose.Schema.Types.ObjectId, ref: 'Vaccine', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  booked: { type: Number, default: 0 }
}, { timestamps: true });

// Prevent duplicate slots for the same hospital, vaccine, and date
slotSchema.index({ hospital: 1, vaccine: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
