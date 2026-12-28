import "dotenv/config";
import exprees from "express";
import cors from "cors";
import dns from "dns";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import carRoutes from "./routes/carRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

// Local DNS override for CGNAT / IP restriction
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["1.1.1.1", "8.8.8.8", "8.8.4.4"]);
}

const app = exprees();
const port = process.env.PORT || 5000;

// Middlewares
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(exprees.json());
app.use(cookieParser());
app.use("/cars", carRoutes);
app.use("/auth", authRoutes);
app.use("/bookings", bookingRoutes);

app.get("/", (req, res) => {
  res.send("Cruze server is running.");
});

app.use((err, req, res, next) => {
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid car ID" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB Atlas");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
