const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

// Import your route modules
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/post");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/auth", authRoutes);
app.use("/posts", postRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Social Media Dashboard API is running 🚀" });
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
});