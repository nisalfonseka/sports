const Booking = require("../models/Booking");
const User = require("../models/User");
const Facility = require("../models/Facility");

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status.toUpperCase();
    }

    const bookings = await Booking.find(filter)
      .populate("userId", "name email")
      .populate("facilityId", "name slug")
      .populate("approvedBy", "name email")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Approve booking
exports.approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "PENDING") {
      return res.status(400).json({ message: "Only PENDING bookings can be approved" });
    }

    // Re-check overlap at approval time
    const overlap = await Booking.findOne({
      _id: { $ne: booking._id },
      facilityId: booking.facilityId,
      status: "APPROVED",
      startTime: { $lt: booking.endTime },
      endTime: { $gt: booking.startTime },
    });

    if (overlap) {
      return res.status(409).json({
        message: "Cannot approve: time slot overlaps with an existing approved booking",
      });
    }

    booking.status = "APPROVED";
    booking.approvedBy = req.user.id;
    booking.approvedAt = new Date();
    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate("userId", "name email")
      .populate("facilityId", "name slug")
      .populate("approvedBy", "name email");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Reject booking
exports.rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "PENDING") {
      return res.status(400).json({ message: "Only PENDING bookings can be rejected" });
    }

    booking.status = "REJECTED";
    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate("userId", "name email")
      .populate("facilityId", "name slug");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Create a facility
exports.createFacility = async (req, res) => {
  try {
    const { name, description, fullDescription, image, pricePerHour, maxPlayers, amenities, openTime, closeTime } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Facility name is required" });
    }

    // Auto-generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    // Check if slug already exists
    const existing = await Facility.findOne({ slug });
    if (existing) {
      return res.status(400).json({ message: "A facility with a similar name already exists" });
    }

    const facility = new Facility({
      name,
      slug,
      description: description || "",
      fullDescription: fullDescription || "",
      image: image || "",
      pricePerHour: pricePerHour || 0,
      maxPlayers: maxPlayers || 0,
      amenities: amenities || [],
      openTime: openTime || "06:00",
      closeTime: closeTime || "22:00",
    });

    await facility.save();
    res.status(201).json(facility);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update a facility
exports.updateFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    const updates = req.body;

    // Re-generate slug if name changed
    if (updates.name && updates.name !== facility.name) {
      const newSlug = updates.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const existing = await Facility.findOne({ slug: newSlug, _id: { $ne: facility._id } });
      if (existing) {
        return res.status(400).json({ message: "A facility with a similar name already exists" });
      }
      updates.slug = newSlug;
    }

    Object.assign(facility, updates);
    await facility.save();

    res.json(facility);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete a facility
exports.deleteFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // Check for future approved bookings
    const futureBookings = await Booking.countDocuments({
      facilityId: facility._id,
      status: "APPROVED",
      endTime: { $gt: new Date() },
    });

    if (futureBookings > 0) {
      return res.status(400).json({
        message: `Cannot delete: facility has ${futureBookings} upcoming approved booking(s). Cancel them first.`,
      });
    }

    await Facility.findByIdAndDelete(req.params.id);
    res.json({ message: "Facility deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};