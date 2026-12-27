import express from "express";
import {
  addCar,
  deleteCar,
  getCarById,
  getCars,
  getMyCars,
  updateCar,
} from "../controllers/carController.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// Public
router.get("/", getCars);

// Private routes
router.get("/my-cars", verifyToken, getMyCars);
router.get("/:id", getCarById);

router.post("/", verifyToken, addCar);
router.patch("/:id", verifyToken, updateCar);
router.delete("/:id", verifyToken, deleteCar);

export default router;
