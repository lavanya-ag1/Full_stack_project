const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendPayoutCompletedEmail } = require("../utils/sendEmail");

// Cookie configuration
const COOKIE_OPTIONS = {
  httpOnly: true, // Prevents access from client-side JavaScript (XSS protection)
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax", // Protects against CSRF
  maxAge: 24 * 60 * 60 * 1000, // 1 day in milliseconds
};

// Signup Controller
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Signup successful",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error during signup" });
  }
};

// Login Controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check if account was created with Google OAuth (no password set)
    if (!user.password) {
      return res.status(400).json({
        message: "This account was registered using Google. Please log in with Google.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || "mysecretkey",
      { expiresIn: "1d" }
    );

    // Set JWT in HTTP-only cookie
    res.cookie("token", token, COOKIE_OPTIONS);

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// Get Current Logged-in User Profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({
      user: {
        ...user.toObject(),
        hasPassword: Boolean(user.password),
      },
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({ message: "Server error fetching user profile" });
  }
};

// Change Password Controller
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!newPassword || !confirmNewPassword) {
      return res.status(400).json({ message: "Please provide your new password and confirmation" });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: "New passwords do not match" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // If user has googleId and no password set, they are Google OAuth only
    if (user.googleId && !user.password) {
      return res.status(400).json({
        message: "Signed in via Google. Password change is not required.",
      });
    }

    // Verify current password
    if (!currentPassword) {
      return res.status(400).json({ message: "Please provide your current password" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password" });
    }

    // Hash and update new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error updating password" });
  }
};

// Redeem Payment Controller
const redeemEarnings = async (req, res) => {
  try {
    const { upiId, amount } = req.body;

    if (!upiId || !upiId.trim()) {
      return res.status(400).json({ message: "Please provide a valid UPI ID" });
    }

    const redeemAmount = Number(amount);
    if (isNaN(redeemAmount) || redeemAmount <= 0) {
      return res.status(400).json({ message: "Please provide a valid amount to redeem" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has sufficient earnings
    const currentEarnings = Number(user.earnings || 0);
    if (redeemAmount > currentEarnings) {
      return res.status(400).json({
        message: `Insufficient earnings. Your current balance is $${currentEarnings.toFixed(2)}.`,
      });
    }

    // Deduct amount from user earnings and add to redeem history
    user.earnings = Math.max(0, currentEarnings - redeemAmount);
    user.redeemHistory.unshift({
      amount: redeemAmount,
      upiId: upiId.trim(),
      status: "Pending",
      requestedAt: new Date(),
    });

    await user.save();

    res.status(200).json({
      message: "Redemption successful! Funds will be transferred to your UPI ID.",
      earnings: user.earnings,
      redeemHistory: user.redeemHistory,
    });
  } catch (error) {
    console.error("Redeem earnings error:", error);
    res.status(500).json({ message: "Server error processing redemption" });
  }
};

// Google OAuth Callback Handler
const googleCallback = (req, res) => {
  try {
    // Generate JWT token for the authenticated user
    const token = jwt.sign(
      { id: req.user._id, email: req.user.email },
      process.env.JWT_SECRET || "mysecretkey",
      { expiresIn: "1d" }
    );

    // Set JWT cookie
    res.cookie("token", token, COOKIE_OPTIONS);

    // Redirect user to frontend home
    const frontendUrl = process.env.FRONTEND
      ? process.env.FRONTEND.replace(/\/$/, "")
      : "http://localhost:5173";
    res.redirect(`${frontendUrl}/home`);
  } catch (error) {
    console.error("Google callback error:", error);
    const frontendUrl = process.env.FRONTEND
      ? process.env.FRONTEND.replace(/\/$/, "")
      : "http://localhost:5173";
    res.redirect(`${frontendUrl}/login?error=OAuthFailed`);
  }
};

// Logout Controller
const logout = (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  res.status(200).json({ message: "Logged out successfully" });
};

// Admin: Get all users' redeem history
const getAllRedeemHistory = async (req, res) => {
  try {
    const users = await User.find({ "redeemHistory.0": { $exists: true } }).select(
      "name email earnings redeemHistory"
    );

    const redeems = [];
    for (const u of users) {
      for (const item of u.redeemHistory) {
        redeems.push({
          redeemId: item._id,
          userId: u._id,
          userName: u.name,
          userEmail: u.email,
          userEarnings: u.earnings || 0,
          amount: item.amount,
          upiId: item.upiId,
          status: item.status,
          requestedAt: item.requestedAt,
        });
      }
    }

    // Sort newest requests first
    redeems.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    res.status(200).json({ redeems });
  } catch (error) {
    console.error("Get all redeem history error:", error);
    res.status(500).json({ message: "Server error fetching redeem history" });
  }
};

// Admin: Mark a redeem request as Completed
const markRedeemCompleted = async (req, res) => {
  try {
    const { userId, redeemId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const redeemItem = user.redeemHistory.id(redeemId);
    if (!redeemItem) {
      return res.status(404).json({ message: "Redeem request not found" });
    }

    if (redeemItem.status === "Completed") {
      return res.status(200).json({
        message: "Redeem request is already marked as Completed",
        redeem: redeemItem,
      });
    }

    redeemItem.status = "Completed";
    await user.save();

    // Send confirmation email to the user (non-blocking if SMTP fails)
    let emailSent = false;
    try {
      emailSent = await sendPayoutCompletedEmail({
        to: user.email,
        name: user.name,
        amount: redeemItem.amount,
        upiId: redeemItem.upiId,
        requestedAt: redeemItem.requestedAt,
      });
    } catch (mailError) {
      console.error("Failed to send payout completion email:", mailError);
    }

    res.status(200).json({
      message: "Redeem request marked as Completed",
      emailSent,
      redeem: redeemItem,
    });
  } catch (error) {
    console.error("Mark redeem completed error:", error);
    res.status(500).json({ message: "Server error updating redeem status" });
  }
};

module.exports = {
  signup,
  login,
  getMe,
  changePassword,
  redeemEarnings,
  googleCallback,
  logout,
  getAllRedeemHistory,
  markRedeemCompleted,
};
