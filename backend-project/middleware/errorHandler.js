const errorHandler = (err, req, res, next) => {
  console.error('API Error:', err);

  const statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle MySQL errors specifically if needed
  if (err.code && err.code.startsWith('ER_')) {
    // Custom database trigger errors
    if (err.sqlState === '45000') {
      message = err.message;
      return res.status(400).json({
        success: false,
        error: 'BusinessLogicError',
        message
      });
    }
    
    // Foreign key constraint violation
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({
        success: false,
        error: 'DatabaseError',
        message: 'Cannot delete or update: this record is referenced by other transactions.'
      });
    }

    if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
      return res.status(400).json({
        success: false,
        error: 'DatabaseError',
        message: 'Invalid foreign key reference: referenced record does not exist.'
      });
    }

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        error: 'DatabaseError',
        message: 'A record with this unique identifier already exists.'
      });
    }

    if (process.env.NODE_ENV !== 'development') {
      message = 'A database error occurred while processing your request.';
    }
  }

  res.status(statusCode).json({
    success: false,
    error: err.name || 'Error',
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
