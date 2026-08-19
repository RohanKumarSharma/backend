import jwt from "jsonwebtoken";

const generateToken = (res, userId, role) => {

  const token = jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || "overlays_super_secret_jwt_key_2026",
    {
      expiresIn: "30d",
    }
  );


  res.cookie("token", token, {
    httpOnly: true,
    secure: false, // localhost ke liye
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });


  return token;
};


export default generateToken;