import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import Car from "./models/Car.js";

if (process.env.NODE_ENV !== "production") {
  dns.setServers(["1.1.1.1", "8.8.8.8", "8.8.4.4"]);
}

const SEED_OWNER = "admin@cruze.com";
const sampleCars = [
  {
    name: "Corolla Cross",
    brand: "Toyota",
    category: "SUV",
    pricePerDay: 65,
    image: "https://placehold.co/600x400?text=Toyota+Corolla+Cross",
    description: "Comfortable crossover, great fuel economy for city driving.",
    features: ["AC", "GPS", "Automatic"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
  {
    name: "Civic",
    brand: "Honda",
    category: "Sedan",
    pricePerDay: 55,
    image: "https://placehold.co/600x400?text=Honda+Civic",
    description: "Smooth ride and a spacious trunk for weekend trips.",
    features: ["AC", "Bluetooth", "Automatic"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
  {
    name: "Model 3",
    brand: "Tesla",
    category: "Luxury",
    pricePerDay: 140,
    image: "https://placehold.co/600x400?text=Tesla+Model+3",
    description:
      "Electric sedan with a premium interior and fast acceleration.",
    features: ["Autopilot", "Heated seats", "Automatic"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
  {
    name: "Hiace",
    brand: "Toyota",
    category: "Van",
    pricePerDay: 90,
    image: "https://placehold.co/600x400?text=Toyota+Hiace",
    description: "Seats 14 passengers, ideal for family or group travel.",
    features: ["AC", "Luggage rack", "Manual"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
  {
    name: "Yaris",
    brand: "Toyota",
    category: "Hatchback",
    pricePerDay: 45,
    image: "https://placehold.co/600x400?text=Toyota+Yaris",
    description: "Small and easy to park, perfect for solo drivers.",
    features: ["AC", "Manual"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
  {
    name: "Fortuner",
    brand: "Toyota",
    category: "SUV",
    pricePerDay: 110,
    image: "https://placehold.co/600x400?text=Toyota+Fortuner",
    description: "Rugged SUV with plenty of space for long road trips.",
    features: ["AC", "GPS", "4WD", "Automatic"],
    location: "Dhaka",
    addedBy: SEED_OWNER,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Car.deleteMany({ addedBy: SEED_OWNER });
    const inserted = await Car.insertMany(sampleCars);

    console.log(`Inserted ${inserted.length} cars`);
  } catch (error) {
    console.log("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
