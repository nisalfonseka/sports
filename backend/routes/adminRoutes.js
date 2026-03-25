const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getAllBookings,
  approveBooking,
  rejectBooking,
  getAllUsers,
  createFacility,
  updateFacility,
  deleteFacility,
} = require("../controllers/adminController");

router.use(authMiddleware, adminMiddleware);

router.get("/bookings", getAllBookings);
router.patch("/bookings/:id/approve", approveBooking);
router.patch("/bookings/:id/reject", rejectBooking);
router.get("/users", getAllUsers);

// Facility management
router.post("/facilities", createFacility);
router.put("/facilities/:id", updateFacility);
router.delete("/facilities/:id", deleteFacility);

module.exports = router;