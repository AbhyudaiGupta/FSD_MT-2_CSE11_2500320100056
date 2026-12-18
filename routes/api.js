import express from "express";

import Room from "../models/room.js";
import Customer from "../models/customer.js";
import Booking from "../models/booking.js";

const router = express.Router();

router.get("/rooms", async (req, res) => {
  res.json(await Room.find());
});
router.get("/rooms/:id", async (req, res) => {
  const record = await Room.findById(req.params.id);
  if (!record) return res.status(404).json({ message: "Room not found." });
  res.json(record);
});
router.post("/rooms", async (req, res) => {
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
router.put("/rooms/:id", async (req, res) => {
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
router.delete("/rooms/:id", async (req, res) => {
  const record = await Room.findByIdAndDelete(req.params.id);
  if (!record) return res.status(404).json({ message: "Room not found." });
  res.json({ message: "Room deleted." });
});

router.post("/customers", async (req, res) => {
  const { customerName, email, phone, address, idProofType } = req.body || {};
  const customer = await Customer.create({
    customerName,
    email,
    phone,
    address,
    idProofType,
  });
  res.status(201).json(customer);
});
router.get("/customers", async (req, res) => {
  res.json(await Customer.find());
});
router.get("/customers/:id", async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer)
    return res.status(404).json({ message: "Customer not found." });
  res.json(customer);
});
router.put("/customers/:id", async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer)
    return res.status(404).json({ message: "Customer not found." });
  const { customerName, email, phone, address, idProofType } = req.body || {};
  customer.set({ customerName, email, phone, address, idProofType });
  await customer.save();
  res.json(customer);
});
router.delete("/customers/:id", async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer)
    return res.status(404).json({ message: "Customer not found." });
  res.json({ message: "Customer deleted." });
});

function validDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

router.post("/bookings", async (req, res) => {
  const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } =
    req.body || {};
  if (
    !customerId ||
    !roomId ||
    !validDate(checkInDate) ||
    !validDate(checkOutDate) ||
    checkOutDate <= checkInDate
  ) {
    return res
      .status(400)
      .json({
        message:
          "Enter both IDs and valid dates. Checkout must be after check-in.",
      });
  }
  const room = await Room.findById(roomId);
  if (!room || !(await Customer.findById(customerId))) {
    return res.status(404).json({ message: "Room or customer not found." });
  }
  if (room.status === "Maintenance") {
    return res.status(400).json({ message: "Room is under maintenance." });
  }
  if (
    !Number.isInteger(numberOfGuests) ||
    numberOfGuests < 1 ||
    numberOfGuests > room.capacity
  ) {
    return res
      .status(400)
      .json({ message: "Guest count must be within room capacity." });
  }
  const overlap = await Booking.exists({
    roomId,
    bookingStatus: "Confirmed",
    checkInDate: { $lt: checkOutDate },
    checkOutDate: { $gt: checkInDate },
  });
  if (overlap)
    return res
      .status(400)
      .json({ message: "Room already booked for these dates." });

  const nights = (new Date(checkOutDate) - new Date(checkInDate)) / 86400000;
  const booking = await Booking.create({
    customerId,
    roomId,
    checkInDate,
    checkOutDate,
    numberOfGuests,
    totalAmount: nights * room.pricePerNight,
  });
  res.status(201).json(booking);
});
router.get("/bookings", async (req, res) => {
  res.json(await Booking.find().populate("customerId roomId"));
});
router.get("/bookings/customer/:customerId", async (req, res) => {
  const customerId = req.params.customerId;
  if (!(await Customer.findById(customerId)))
    return res.status(404).json({ message: "Customer not found." });
  res.json(await Booking.find({ customerId }).populate("roomId"));
});
router.get("/bookings/:id", async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(
    "customerId roomId",
  );
  if (!booking) return res.status(404).json({ message: "Booking not found." });
  res.json(booking);
});
router.put("/bookings/:id/cancel", async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found." });
  booking.bookingStatus = "Cancelled";
  await booking.save();
  res.json(booking);
});

export default router;
