import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = Router();
const getPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

router.post("/register", (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: "Name, email, and password are required." });
  }

  if (password.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters." });
  }

  return bcrypt
    .hash(password, 10)
    .then((passwordHash) =>
      User.create({ name: name.trim(), email: email.trim(), passwordHash })
    )
    .then((user) =>
      res.status(201).json({
        message: "Account created.",
        user: getPublicUser(user),
      })
    )
    .catch((error) => {
      if (error.code === 11000) {
        return res
          .status(409)
          .json({ message: "An account with this email already exists." });
      }

      console.error("Unable to register account:", error);
      return res.status(500).json({ message: "Unable to create account." });
    });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  }

  return User.findOne({ email: email.trim().toLowerCase() })
    .then((user) => {
      if (!user) {
        return res
          .status(401)
          .json({ message: "Invalid email or password." });
      }

      return bcrypt.compare(password, user.passwordHash).then((isMatch) => {
        if (!isMatch) {
          return res
            .status(401)
            .json({ message: "Invalid email or password." });
        }

        const token = jwt.sign(
          { userId: user._id, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "1d" }
        );

        return res.json({
          message: "Login successful.",
          token,
          user: getPublicUser(user),
        });
      });
    })
    .catch((error) => {
      console.error("Unable to log in:", error);
      return res.status(500).json({ message: "Unable to log in." });
    });
});

export default router;
