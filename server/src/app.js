
const express = require("express");
const cors = require("cors");

const analysisRoutes = require("./routes/analysis.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "JobLens API is running"
  });
});

app.use("/api/analyses", analysisRoutes);
app.use("/api/auth", authRoutes);

module.exports = app;
