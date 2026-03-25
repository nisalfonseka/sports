const mongoose = require("mongoose");

const facilitySchema = new mongoose.Schema({
  name: String,
  slug: { type: String, unique: true },
  description: String,
  fullDescription: String,
  image: String,
  pricePerHour: { type: Number, default: 0 },
  maxPlayers: { type: Number, default: 0 },
  amenities: [String],
  openTime: String,
  closeTime: String
});

module.exports = mongoose.model("Facility", facilitySchema);