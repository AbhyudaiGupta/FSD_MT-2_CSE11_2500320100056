import "dotenv/config";
import express from "express";
import connectDB from "./db.js";
import router from "./routes/api.js";

const app = express();
app.use(express.json());
app.use("/api", router);
app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((error, req, res, next) => {
  if (error.code === 11000)
    return res.status(409).json({ message: "Room number already exists." });
  if (
    error.name === "ValidationError" ||
    error.name === "CastError" ||
    error.status === 400
  ) {
    return res.status(400).json({ message: error.message });
  }
  res.status(500).json({ message: "Could not complete request." });
});

await connectDB();
app.listen(3000, "localhost", () =>
  console.log("Hotel API running at http://localhost:3000/api/rooms"),
);
