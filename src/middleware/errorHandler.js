const errorHander = (error, req, res, next) => {
  console.error(error);

  if (error.name == "validation") {
    return res
      .status(400)
      .json({
        success: false,
        message: "Validation failed",
        error: error.errors,
      });
  }

  return res.status(error.status || 500).json({
    success: false,
    message: error.message,
    error: error.errors
  });
};

module.exports = errorHander;