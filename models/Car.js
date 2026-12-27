import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Sedan", "SUV", "Hatchback", "Luxury", "Van"],
    },
    pricePerDay: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    description: { type: String, default: "" },
    features: { type: [String], default: [] },
    location: { type: String, default: "Dhaka" },
    status: {
      type: String,
      enum: ["available", "unavailable"],
      default: "available",
    },
    addedBy: { type: String, required: true, lowercase: true },
  },
  { timestamps: true },
);

carSchema.index({ brand: 1, category: 1, pricePerDay: 1 });

export default mongoose.model("Car", carSchema);
