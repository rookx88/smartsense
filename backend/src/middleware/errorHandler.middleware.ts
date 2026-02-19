import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  // Default error
  let status = 500;
  let message = 'Internal server error';

  // Handle specific error types
  if (err.message.includes('duplicate key')) {
    status = 409;
    message = 'Resource already exists';
  } else if (err.message.includes('not found')) {
    status = 404;
    message = err.message;
  } else if (err.message.includes('Invalid') || err.message.includes('invalid')) {
    status = 400;
    message = err.message;
  } else if (err.message.includes('limit')) {
    status = 429;
    message = err.message;
  } else if (err.message) {
    message = err.message;
  }

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};


