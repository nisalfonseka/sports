const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Facility = require("../models/Facility");
const User = require("../models/User");

const facilities = [
  {
    name: "Futsal / Football Ground",
    slug: "futsal-football",
    description: "Professional FIFA-standard futsal court with premium turf.",
    fullDescription:
      "Experience the thrill of futsal on our professional-grade court featuring FIFA-certified artificial turf, LED floodlights for night games, and shock-absorbent flooring. Perfect for competitive matches, training sessions, or casual games with friends.",
    image: "/images/futsal.jpg",
    pricePerHour: 80,
    maxPlayers: 10,
    amenities: [
      "FIFA-certified turf",
      "LED floodlights",
      "Changing rooms",
      "Showers",
      "Equipment rental",
      "Scoreboard",
    ],
    openTime: "06:00",
    closeTime: "22:00",
  },
  {
    name: "Badminton Court",
    slug: "badminton",
    description: "Olympic-standard badminton courts with wooden flooring.",
    fullDescription:
      "Play on our Olympic-standard badminton courts featuring sprung wooden flooring, professional-grade nets, and climate-controlled environment. Ideal for singles, doubles, training, or tournaments.",
    image: "/images/badminton.jpg",
    pricePerHour: 40,
    maxPlayers: 4,
    amenities: [
      "Sprung wooden floor",
      "Professional nets",
      "Climate control",
      "Changing rooms",
      "Racket rental",
      "Shuttlecocks provided",
    ],
    openTime: "07:00",
    closeTime: "21:00",
  },
  {
    name: "Swimming Pool",
    slug: "swimming-pool",
    description: "Olympic-size swimming pool with heated water.",
    fullDescription:
      "Dive into our Olympic-size swimming pool featuring heated water year-round, 8 professional lanes, and advanced filtration systems. Suitable for competitive training, lap swimming, or leisurely swims.",
    image: "/images/swimming.jpg",
    pricePerHour: 50,
    maxPlayers: 32,
    amenities: [
      "Heated water",
      "8 swimming lanes",
      "Professional timing",
      "Locker rooms",
      "Sauna",
      "Swimming lessons",
    ],
    openTime: "05:00",
    closeTime: "20:00",
  },
];

const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: "admin@arena.com" });
    if (!existing) {
      const hashedPassword = await bcrypt.hash("123456", 10);
      await User.create({
        name: "Admin",
        email: "admin@arena.com",
        password: hashedPassword,
        role: "admin",
      });
      console.log("Admin user seeded");
    }
  } catch (err) {
    console.error("Admin seed error:", err);
  }
};

const seedFacilities = async () => {
  try {
    const count = await Facility.countDocuments();
    if (count === 0) {
      await Facility.insertMany(facilities);
      console.log("Facilities seeded");
    }
  } catch (err) {
    console.error("Seed error:", err);
  }
};

const seed = async () => {
  await seedFacilities();
  await seedAdmin();
};

module.exports = seed;