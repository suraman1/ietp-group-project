const errorHandler = (error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  console.error(error);
  res.status(500).json({ error: "Server error" });
};

module.exports = errorHandler;
