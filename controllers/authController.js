import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Cookie settings in one place, so set and clear use identical options
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  // Local dev: client and server share the "localhost" site, so 'lax' works.
  // Production on Vercel: different domains, so the cookie needs 'none' plus 'secure'.
  sameSite: isProduction ? "none" : "lax",
};

const createToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

// Removes the password before sending user data back
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  photo: user.photo,
});

export const register = async (req, res) => {
  const { name, email, password, photo } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const user = await User.create({ name, email, password, photo });

  const token = createToken(user);
  res
    .cookie("token", token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 })
    .status(201)
    .json(publicUser(user));
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  // Ask for the password explicitly, since the schema hides it by default
  const user = await User.findOne({ email }).select("+password");

  // Same message for both cases, so attackers can't tell which emails exist
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = createToken(user);
  res
    .cookie("token", token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 })
    .json(publicUser(user));
};

export const logout = (req, res) => {
  res.clearCookie("token", cookieOptions).json({ message: "Logged out" });
};

// Lets the front end ask "who is logged in?" when the page reloads
export const getMe = async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(publicUser(user));
};
