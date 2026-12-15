
import UserSession from "../models/UserSession.js";

const durationToMilliseconds = (value = "7d") => {
  const match = String(value).match(/^(\d+)(s|m|h|d)$/);

  if (!match) {
    throw new Error("Invalid JWT_REFRESH_EXPIRES format.");
  }

  const amount = Number(match[1]);

  const units = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * units[match[2]];
};

export const getUserSessionExpiry = () => {
  const duration = process.env.JWT_REFRESH_EXPIRES || "7d";

  return new Date(
    Date.now() + durationToMilliseconds(duration)
  );
};

export const revokeUserSession = async (
  session,
  reason = "logout",
) => {
  if (!session || !session.isActive) return;

  session.isActive = false;
  session.loggedOutAt = new Date();
  session.revokedAt = new Date();
  session.revokeReason = reason;

  await session.save();
};

export const revokeAllUserSessions = async (
  userId,
  reason = "logout_all",
) => {
  const now = new Date();

  await UserSession.updateMany(
    {
      user: userId,
      isActive: true,
    },
    {
      $set: {
        isActive: false,
        loggedOutAt: now,
        revokedAt: now,
        revokeReason: reason,
      },
    },
  );
};
