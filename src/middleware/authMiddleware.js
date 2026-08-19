// import jwt from "jsonwebtoken";
// import User from "../models/User.js";

// export const protect = async (req, res, next) => {
//   let token;
//   if (
//     req.headers.authorization &&
//     req.headers.authorization.startsWith("Bearer")
//   ) {
//     try {
//       token = req.headers.authorization.split(" ")[1];
//       const decoded = jwt.verify(
//         token,
//         process.env.JWT_SECRET || "overlays_super_secret_jwt_key_2026",
//       );
//       req.user = await User.findById(decoded.userId).select("-password");
//       next();
//     } catch (error) {
//       return res.status(401).json({ message: "Not authorized, invalid token" });
//     }
//   }
//   if (!token) return res.status(401).json({ message: "No token provided" });
// };

// export const isSeller = (req, res, next) => {
//   if (req.user && (req.user.role === "seller" || req.user.role === "admin")) {
//     next();
//   } else {
//     res
//       .status(403)
//       .json({ message: "Access denied. Seller permissions required." });
//   }
// };


import jwt from "jsonwebtoken";
import User from "../models/User.js";


export const protect = async (req, res, next) => {

  let token;


  // Cookie se token lo
  if (req.cookies && req.cookies.token) {

    token = req.cookies.token;

  }


  // Agar header se bhi token aaye
  if (
    !token &&
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {

    token = req.headers.authorization.split(" ")[1];

  }


  if (!token) {
    return res.status(401).json({
      message:"No token provided"
    });
  }



  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "overlays_super_secret_jwt_key_2026"
    );


    req.user = await User.findById(decoded.userId)
      .select("-password");


    next();


  } catch(error){

    return res.status(401).json({
      message:"Invalid token"
    });

  }

};

export const isSeller = (req, res, next) => {

  if (
    req.user &&
    (req.user.role === "seller" || req.user.role === "admin")
  ) {
    next();
  } 
  else {
    res.status(403).json({
      message:"Access denied. Seller permissions required."
    });
  }

};