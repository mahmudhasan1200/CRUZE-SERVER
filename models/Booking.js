import mongoose from "mongoose";
const bookingSchema = new mongoose.Schema(
  {
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    carName: { type: String, required: true },
    carImage: { type: String, default: "" },
    pricePerDay: { type: Number, required: true },
    // From the Token
    userEmail: { type: String, required: true, lowercase: true },

    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

bookingSchema.index({ car: 1, startDate: 1, endDate: 1 });

bookingSchema.index({ userEmail: 1 });

export default mongoose.model("Booking", bookingSchema);
