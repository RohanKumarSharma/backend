import imagekit from "../config/imagekit.js";

export const getImageKitAuth = async (req, res) => {
  try {
    const authenticationParameters =
      imagekit.getAuthenticationParameters();

    res.status(200).json({
      success: true,
      ...authenticationParameters,
    });
  } catch (error) {
    console.log("ImageKit Auth Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate ImageKit authentication",
    });
  }
};