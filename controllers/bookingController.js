import Booking from "../models/Booking.js";
import Car from "../models/Car.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const createBooking = async (req, res) => {
  const { carId, startDate, endDate } = req.body;

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime() || Number.isNaN(end.getTime()))) {
    return res.status(400).json({ message: "Invalid dates" });
  }

  if (end <= start) {
    return res
      .status(400)
      .json({ message: "End date must be after start date" });
  }

  //   Stop allowing past bookings
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (start < today) {
    return res
      .status(400)
      .json({ message: "Start date connot be in the past" });
  }

  const car = await Car.findById(carId);

  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }

  if (car.status !== "available") {
    return res
      .status(400)
      .json({ message: "This car is not available for booking" });
  }

  const conflict = await Booking.findOne({
    car: car._id,
    startDate: { $lt: end },
    endDate: { $gt: start },
  });

  if (conflict) {
    return res
      .status(409)
      .json({ message: "This car is already booked for those dates" });
  }

  const days = Math.max(1, Math.ceil((end - start) / ONE_DAY_MS));

  const booking = await Booking.create({
    car: car._id,
    carName: car.name,
    carImage: car.image,
    pricePerDay: car.pricePerDay,
    userEmail: req.user.email,
    startDate: start,
    endDate: end,
    totalPrice: days * car.pricePerDay,
  });

  res.status(201).json(booking);
};

export const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ userEmail: req.user.email }).sort({
    startDate: -1,
  });
  res.json(bookings);
};

export const deleteBookings = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }

  if (booking.userEmail !== req.user.email) {
    return res
      .status(403)
      .json({ message: "You can only remove your own bookings" });
  }

  await booking.deleteOne();
  res.json({ message: "Booking removed" });
};
