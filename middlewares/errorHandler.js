
const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message || err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong.";

  // MongoDB Duplicate Key

  if (err.code === 11000) {
    statusCode = 409;

    const field = Object.keys(
      err.keyPattern || {},
    )[0];

    message = field
      ? `${field} already exists.`
      : "Duplicate record.";
  }

  // Mongoose Validation

  if (err.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid ObjectId

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
  }

  return res.status(statusCode).json({
    success: false,

    message:
      statusCode === 500 &&
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : message,
  });
};

export default errorHandler;
