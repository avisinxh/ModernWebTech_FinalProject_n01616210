const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, required: true },
  year:        { type: Number },
  genres:      { type: [String], default: [] },
  rating:      { type: Number, min: 0, max: 10 },
  thumbnail:   { type: String }, // path or URL
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  seeded:      { type: Boolean, default: false } // seeded from external API => non-editable
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
