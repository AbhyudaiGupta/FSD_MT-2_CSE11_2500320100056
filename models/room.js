import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, trim: true, unique: true },
  roomType: {
    type: String,
    required: true,
    enum: ["Single", "Double", "Deluxe"],
  },
  pricePerNight: { type: Number, required: true },
  capacity: { type: Number, required: true },
  amenities: [String],
  status: {
    type: String,
    required: true,
    enum: ["Available", "Maintenance"],
    default: "Available",
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Room", roomSchema);
