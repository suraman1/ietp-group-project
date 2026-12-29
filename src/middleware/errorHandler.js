const errorHander = (err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Invalid request." });
  if (err.code === "22P02")
    return res.status(404).json({ error: "Not found." });
  if (err.type === "entity.too.large")
    return res.status(413).json({ error: "Request is too large." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
};

module.exports = errorHander;
