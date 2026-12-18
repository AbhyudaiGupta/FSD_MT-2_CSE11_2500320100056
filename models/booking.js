import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  checkInDate: Date,
  checkOutDate: Date,
  numberOfGuests: Number,
  totalAmount: Number,
  bookingStatus: {
    type: String,
    enum: ["Confirmed", "Cancelled"],
    default: "Confirmed",
  },
  bookingDate: { type: Date, default: Date.now },
});

export default mongoose.model("Booking", bookingSchema);
