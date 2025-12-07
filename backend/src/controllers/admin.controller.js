import User from "../models/user.models.js";
import jwt from "jsonwebtoken";
import validator from "validator";
import bcrypt from "bcryptjs";

export const adminRegister = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      throw new Error("All field is required !");
    }
    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format !");
    }
    if (!validator.isStrongPassword(password)) {
      throw new Error("Week password !");
    }
    if (firstName.length < 3 || firstName.length > 20) {
      throw new Error(
        "FirstName must be greater then 6 and lessthen 20 charecter!"
      );
    }
    if (lastName.length < 3 || lastName.length > 20) {
      throw new Error(
        "LastName must be greater then 6 and lessthen 20 charecter!"
      );
    }
    if (password.length < 6) {
      throw new Error("password mustbe greaterthen 6 cherecter");
    }
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      throw new Error("User already existes");
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashPassword,
      role: "admin",
    });
    const token = jwt.sign(
      { userId: user._id, email: email, role: "admin" },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      }
    );
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    return res
      .status(201)
      .json({ success: true, message: "Admin signup successfully" });
  } catch (error) {
    console.log("Error in AdminRegister", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};
