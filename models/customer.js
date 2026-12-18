import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
  customerName: String,
  email: String,
  phone: String,
  address: String,
  idProofType: {
    type: String,
    enum: ["Aadhaar", "Passport", "Driving Licence"],
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Customer", customerSchema);
