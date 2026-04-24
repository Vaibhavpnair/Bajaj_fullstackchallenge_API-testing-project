const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
  override: true
});

const express = require("express");
const cors = require("cors");

const { config } = require("./config");
const { processHierarchies } = require("./bfhlService");

const app = express();

app.use(cors());
app.use(express.json({ limit: "256kb" }));

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "SRM BFHL API is running",
    endpoint: "/bfhl"
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.post("/bfhl", (req, res, next) => {
  try {
    const result = processHierarchies(req.body?.data, {
      userId: config.userId,
      emailId: config.emailId,
      collegeRollNumber: config.collegeRollNumber
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    error: statusCode === 500 ? "Internal server error" : error.message
  });
});

app.listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`);
});
