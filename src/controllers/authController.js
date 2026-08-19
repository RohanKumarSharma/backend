import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import axios from "axios";
import { sendSMS } from "../utils/sendSms.js";

// ─────────────────────────────────────────
// User Phone OTP Send
// ─────────────────────────────────────────

export const sendOtp = async (req, res) => {
  try {

    const { phone } = req.body;


    if (!phone || phone.length !== 10) {
      return res.status(400).json({
        message:"Invalid phone number"
      });
    }


    const otpCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();


    // Send OTP SMS
    await sendSMS(phone, otpCode);



    let user = await User.findOne({phone});


    if(!user){
      user = new User({
        phone,
        role:"user"
      });
    }


    user.otp = {
      code:otpCode,
      expiresAt:new Date(
        Date.now()+10*60*1000
      )
    };


    await user.save();



    res.status(200).json({
      success:true,
      message:"OTP sent successfully"
    });


  } catch(error){

    console.log(
      "sendOtp Error:",
      error.message
    );


    res.status(500).json({
      message:"Server error while sending OTP"
    });
  }
};

// ─────────────────────────────────────────
// User Phone OTP Verify
// ─────────────────────────────────────────
export const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone and OTP are required" });
    }

    const user = await User.findOne({ phone });

    if (!user || !user.otp) {
      return res.status(400).json({ message: "Invalid OTP request" });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otp.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    user.otp = null;
    await user.save();

    const token = generateToken(res, user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: { id: user._id, phone: user.phone, role: user.role },
    });

  } catch (error) {
    console.error("verifyOtp Error:", error);
    res.status(500).json({ message: "Server error while verifying OTP" });
  }
};

// ─────────────────────────────────────────
// Firebase Phone OTP Verify ✅ NEW
// ─────────────────────────────────────────
export const verifyFirebaseOtp = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "Firebase ID token required" });
    }

    // ✅ Firebase REST API se verify karo (No service account needed)
    const firebaseRes = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyA3rvtrY8MDk9j8GkLPvsO9kcT9NZIc24Q`,
      { idToken }
    );

    const firebaseUser = firebaseRes.data.users[0];
    const phone = firebaseUser.phoneNumber;

    if (!phone) {
      return res.status(400).json({ message: "Phone number not found in token" });
    }

    // User find karo ya banao
    let user = await User.findOne({ phone });
    if (!user) {
      user = new User({ phone, role: "user" });
      await user.save();
    }

    const token = generateToken(res, user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: { id: user._id, phone: user.phone, role: user.role },
    });
    
  } catch (error) {
    console.error("Firebase verify error:", error.response?.data || error.message);
    res.status(401).json({ message: "Invalid or expired Firebase token" });
  }
};

// ─────────────────────────────────────────
// Seller Register (Email & Password)
// ─────────────────────────────────────────
export const registerSeller = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existingSeller = await User.findOne({ email });
    if (existingSeller) {
      return res.status(409).json({ message: "Seller already exists with this email" });
    }

    const seller = new User({
      name,
      email,
      password,
      phone,
      role: "seller",
    });

    await seller.save();

    const token = generateToken(res, seller._id, seller.role);

    res.status(201).json({
      success: true,
      token,
      seller: {
        id: seller._id,
        name: seller.name,
        email: seller.email,
        role: seller.role,
      },
    });

  } catch (error) {
    console.error("registerSeller Error:", error);
    res.status(500).json({ message: "Server error while registering seller" });
  }
};

// ─────────────────────────────────────────
// Seller Login (Email & Password)
// ─────────────────────────────────────────
export const loginSeller = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const seller = await User.findOne({ email });

    if (!seller || seller.role !== "seller") {
      return res.status(401).json({ message: "No seller account found with this email" });
    }

    const isMatch = await seller.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = generateToken(res, seller._id, seller.role);

    res.status(200).json({
      success: true,
      token,
      seller: {
        id: seller._id,
        name: seller.name,
        email: seller.email,
        role: seller.role,
      },
    });

  } catch (error) {
    console.error("loginSeller Error:", error);
    res.status(500).json({ message: "Server error while logging in" });
  }
};


//___________________________________________
// Logout
//___________________________________________

export const logout = async (req, res) => {
  try {
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      sameSite: "lax",
      secure: false,
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ─────────────────────────────────────────
// Update User Profile
// ─────────────────────────────────────────

export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Name update
    if (name !== undefined) {
      user.name = name.trim();
    }

    // Email update
    if (email !== undefined) {
      user.email = email.trim().toLowerCase();
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    // Duplicate email
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while updating profile",
    });
  }
};