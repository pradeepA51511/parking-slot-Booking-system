// middleware/roleAuth.js
module.exports = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: "No user found" });
    }

    if (req.user.role !== role) {
      return res.status(403).json({ msg: `Access denied. ${role} role required` });
    }

    next();
  };
};
