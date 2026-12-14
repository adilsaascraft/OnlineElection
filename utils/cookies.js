
const refreshCookieOptions = {
  httpOnly: true,

  secure: process.env.NODE_ENV === "production",

  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",

  path: "/api/admin/auth",
};

export const setRefreshTokenCookie = (
  res,
  refreshToken,
) => {
  res.cookie("refreshToken", refreshToken, {
    ...refreshCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearRefreshTokenCookie = (res) => {
  res.clearCookie(
    "refreshToken",
    refreshCookieOptions,
  );
};
