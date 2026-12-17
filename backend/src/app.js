import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import apiRoutes from "./routes/index.js";
import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

// Security and request middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Project Graveyard API is running!",
  });
});

// API routes
app.use("/api", apiRoutes);

// Handle unknown routes
app.use(notFoundMiddleware);

// Centralized error handling (must be last)
app.use(errorMiddleware);

export default app;