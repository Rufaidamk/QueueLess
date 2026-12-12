import mongoose from "mongoose";

const doctorSchema =new mongoose.Schema({ 
     name:{type:String,required:true},
     userId: { type: mongoose.Schema.Types.ObjectId,ref: 'User',required: true},
    specialization: {type: String, required: true },
    qualifications: {type: [String],required: true,default: []},
    experience: {   type: Number,  required: true },
    consultationFee: { type: Number, required: true},
    available: {  type: Boolean, default: true},
    currentStatus: { type: String,enum: [
    "available",
    "in_ot",
    "in_labour_room",
    "emergency",
    "on_break",
    "unavailable"
  ], default: "available"},

statusMessage: { type: String, default: ""},
expectedReturnTime: { type: Date,default: null},
statusUpdatedAt: { type: Date,  default: Date.now},

profilePicture: { url: {type: String,default: "",},
             publicId: { type: String, default: "",},
},
hospitalName: { type: String, required: true }
}, { timestamps: true });

const doctorModel =
  mongoose.models.Doctor || mongoose.model("Doctor", doctorSchema);

export default doctorModel;