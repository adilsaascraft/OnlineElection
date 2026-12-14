
import { errorResponse } from "../utils/response.js";

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.admin) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Authentication required.",
      });
    }

    const adminRole = "admin";

    if (
      roles.length > 0 &&
      !roles.includes(adminRole)
    ) {
      return errorResponse(res, {
        statusCode: 403,
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
};

export default authorize;
