
import jwt from "jsonwebtoken";
import crypto from "crypto";

const generateUserTokens = ({ user, sessionId }) => {
  const accessToken = jwt.sign(
    {
      id: user._id.toString(),
      role: "user",
      tokenType: "access",
      sessionId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES || "1d",
    },
  );

  const refreshToken = jwt.sign(
    {
      id: user._id.toString(),
      role: "user",
      tokenType: "refresh",
      sessionId,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
    },
  );

  return {
    accessToken,
    refreshToken,
  };
};

export default generateUserTokens;
