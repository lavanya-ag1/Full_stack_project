const express = require("express");
const router = express.Router();
const passport = require("passport");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  signup,
  login,
  getMe,
  changePassword,
  redeemEarnings,
  googleCallback,
  logout,
  getAllRedeemHistory,
  markRedeemCompleted,
} = require("../controllers/userController");

// Standard email/password routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

// Get current logged-in user profile from HTTP-only cookie
router.get("/me", authMiddleware, getMe);

// Change password route
router.post("/change-password", authMiddleware, changePassword);

// Redeem payments route
router.post("/redeem", authMiddleware, redeemEarnings);

// Admin routes for managing all users' redeem requests
router.get("/admin/redeems", authMiddleware, adminMiddleware, getAllRedeemHistory);
router.patch(
  "/admin/redeems/:userId/:redeemId/complete",
  authMiddleware,
  adminMiddleware,
  markRedeemCompleted
);

// Google OAuth login route (initiates authentication)
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

// Google OAuth callback route (Google redirects here after user signs in)
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND || "http://localhost:5173"}/login?error=OAuthFailed`,
    session: false,
  }),
  googleCallback
);

module.exports = router;
