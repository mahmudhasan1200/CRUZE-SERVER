import Car from "../models/Car.js";

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const sortOptions = {
  price_asc: { pricePerDay: 1 },
  price_desc: { pricePerDay: -1 },
  name_asc: { name: 1 },
  newest: { createdAt: -1 },
};

export const getCars = async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 9,
  } = req.query;

  const query = { status: "available" };

  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [{ name: pattern }, { brand: pattern }];
  }

  if (category) {
    query.category = category;
  }

  if (minPrice || maxPrice) {
    query.pricePerDay = {};
    if (minPrice) query.pricePerDay.$gte = Number(minPrice);
    if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
  }

  const pageNumber = Math.max(1, Number(page));
  const pageSize = Math.min(50, Math.max(1, Number(limit)));

  const [cars, total] = await Promise.all([
    Car.find(query)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize),
    Car.countDocuments(query),
  ]);

  res.json({
    cars,
    total,
    page: pageNumber,
    totalPages: Math.ceil(total / pageSize),
  });
};

export const getCarById = async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }

  res.json(car);
};

const CAR_FIELDS = [
  "name",
  "brand",
  "category",
  "pricePerDay",
  "image",
  "description",
  "features",
  "location",
  "status",
];

const pickCarFields = (body) =>
  Object.fromEntries(
    Object.entries(body).filter(([key]) => CAR_FIELDS.includes(key)),
  );

export const addCar = async (req, res) => {
  const car = await Car.create({
    ...pickCarFields(req.body),
    addedBy: req.user.email,
  });

  res.status(201).json(car);
};

export const getMyCars = async (req, res) => {
  const cars = await Car.find({ addedBy: req.user.email }).sort({
    createdAt: -1,
  });
  res.json(cars);
};

export const updateCar = async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }

  // Logged in, but not the owner: 403 Forbidden
  if (car.addedBy !== req.user.email) {
    return res.status(403).json({ message: "You can only edit your own cars" });
  }

  Object.assign(car, pickCarFields(req.body));
  await car.save(); // runs the schema validation again

  res.json(car);
};

export const deleteCar = async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }

  if (car.addedBy !== req.user.email) {
    return res
      .status(403)
      .json({ message: "You can only delete your own cars" });
  }

  await car.deleteOne();
  res.json({ message: "Car deleted" });
};
