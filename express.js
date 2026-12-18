import "dotenv/config";
import express from "express";
import connectDB from "./db.js";
import Room from "./models/room.js";

const app = express();
app.use(express.json());

app.get("/api/rooms", async (req, res) => {
  res.json(await Room.find());
});

app.get("/api/rooms/:id", async (req, res) => {
  const record = await Room.findById(req.params.id);
  if (!record) return res.status(404).json({ message: "Room not found." });
  res.json(record);
});

app.post("/api/rooms", async (req, res) => {
  const { roomNumber, roomType, pricePerNight, capacity, amenities, status } =
    req.body || {};
  const room = await Room.create({
    roomNumber,
    roomType,
    pricePerNight,
    capacity,
    amenities,
    status,
  });
  res.status(201).json(room);
});

app.put("/api/rooms/:id", async (req, res) => {
  const id = req.params.id;
  const room = await Room.findById(id);
  if (!room) return res.status(404).json({ message: "Room not found." });

  const { roomNumber, roomType, pricePerNight, capacity, amenities, status } =
    req.body || {};
  room.set({
    roomNumber,
    roomType,
    pricePerNight,
    capacity,
    amenities: amenities || [],
    status: status ?? "Available",
  });
  await room.save();
  res.json(room);
});

app.delete("/api/rooms/:id", async (req, res) => {
  const record = await Room.findByIdAndDelete(req.params.id);
  if (!record) return res.status(404).json({ message: "Room not found." });
  res.json({ message: "Room deleted." });
});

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
