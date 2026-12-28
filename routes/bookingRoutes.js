import express from "express";
import {
  createBooking,
  deleteBookings,
  getMyBookings,
} from "../controllers/bookingController.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", createBooking);
router.get("/my-bookings", getMyBookings);
router.delete("/:id", deleteBookings);

export default router;
