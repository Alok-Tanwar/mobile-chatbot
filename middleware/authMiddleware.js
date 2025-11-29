// Example authentication middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  // Add your token verification logic here
  // For example: verify JWT token

  next();
};

module.exports = authMiddleware;
