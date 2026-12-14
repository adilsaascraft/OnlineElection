
import jwt from "jsonwebtoken";

const generateTokens = async ({ admin }) => {
  if (!admin?._id) {
    throw new Error("Admin is required to generate tokens.");
  }

  // Access Token

  const accessToken = jwt.sign(
    {
      id: admin._id,
      role: "admin",
      tokenType: "access",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES || "1d",
    },
  );

  // Refresh Token

  const refreshToken = jwt.sign(
    {
      id: admin._id,
      role: "admin",
      tokenType: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn:
        process.env.JWT_REFRESH_EXPIRES || "7d",
    },
  );

  return {
    accessToken,
    refreshToken,
  };
};

export default generateTokens;
