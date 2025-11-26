
export class ApiError extends Error {
  constructor(statusCode, message, details = {}) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export const notFoundHandler = (req, res, next) => {
  const error = new ApiError(404, `Route ${req.originalUrl} not found`);
  next(error);
};


export const errorHandler = (err, req, res, next) => {
  console.error("🔥 BACKEND ERROR:", err);

  const statusCode = err.statusCode || 500;

  const payload = {
    statusCode,
    message: err.message || "Internal server error"
  };

  if (err.details && Object.keys(err.details).length) {
    payload.details = err.details;
  }

  if (process.env.NODE_ENV !== "production") {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};
