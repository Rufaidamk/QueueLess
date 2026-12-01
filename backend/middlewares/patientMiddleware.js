const patientMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "patient") {
    return next();
  }

  return res.status(403).json({
    message: "Only patients can book appointments."
  });
};

export default patientMiddleware;