import express from "express";
import {
  registerSeller,
  sendOtp,
  verifyOtp,
  verifyFirebaseOtp,
  loginSeller,
  logout,
  updateProfile
} from "../controllers/authController.js";
import { protect, isSeller } from "../middleware/authMiddleware.js";


const router = express.Router();
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/seller/register", registerSeller);
router.post("/seller/login", loginSeller);
router.post("/logout", logout);
router.put("/profile", protect, updateProfile);


router.get("/seller/dashboard", protect, isSeller, (req, res) => {
  res.json({ success: true, message: "Welcome Seller!", seller: req.user });
});

router.post("/verify-firebase-otp", verifyFirebaseOtp);

router.get("/me", protect, (req,res)=>{    // ye updated hai frontend 2 se

  res.json({
    success:true,
    user:req.user
  });

});

export default router;