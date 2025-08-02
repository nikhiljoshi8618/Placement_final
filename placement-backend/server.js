const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();
const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const path = require("path");
const app = express();
app.use(cors());

app.use(express.json());
  
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT = process.env.PORT || 5000;

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("MongoDB connected..."))
  .catch((err) => console.error("MongoDB connection error:", err));

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Updated Cloudinary storage - using image type for PDFs to make them viewable
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    // Check if it's a PDF
    if (file.mimetype === 'application/pdf') {
  return {
    folder: "placements/pdfs",
    resource_type: "raw", // Use raw for actual PDF files
    format: "image",
    public_id: `${file.originalname.split('.')[0]}_${Date.now()}`,
    flags: "attachment:false"
  };
}

 else {
      return {
        folder: "placements/docs",
        resource_type: "raw",
        format: async (req, file) => {
          const ext = file.originalname.split('.').pop().toLowerCase();
          return ext;
        },
        public_id: `${file.originalname.split('.')[0]}_${Date.now()}`
      };
    }
  },
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed!'));
    }
  }
});

/* ------------------ SCHEMAS ------------------ */

// Profile Collection
const profileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  usn: { type: String, required: true, unique: true },
  semester: { type: String, required: true },
  backlog: { type: String, required: true },
  cgpa: { type: String, required: true },
  email: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});
const Profile = mongoose.model("Profile", profileSchema);

// Placed Students
const placedStudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true },
  branch: { type: String, required: true },
  cgpa: { type: Number, required: true },
  company: { type: String, required: true },
  package: { type: String, required: true },
  placementDate: { type: Date, required: true },
  timestamp: { type: Date, default: Date.now },
  email: {type:String, required:true},
  phonenumber: {type:String , required:true} ,
});
const PlacedStudent = mongoose.model("PlacedStudent", placedStudentSchema);

// Feedback Collection
const feedbackSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  fileURL: String,
  fileName: String,
  publicId: String,
  fileType: String, // 'pdf', 'doc', 'docx'
});
const Feedback = mongoose.model("Feedback", feedbackSchema);

// Placements Collection
const placementSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  description: { type: String, required: true },
  fileURL: String,
  fileName: String,
  publicId: String,
  fileType: String, // 'pdf', 'doc', 'docx'
  timestamp: { type: Date, default: Date.now },
});
const Placement = mongoose.model("Placement", placementSchema);

/* ------------------ ROUTES ------------------ */

// Health check route
app.get("/", (req, res) => {
  res.send("Server is up and running");
});

// Profile Routes
app.post("/api/profile", async (req, res) => {
  const { name, usn, semester, backlog, cgpa, email } = req.body;

  if (!name || !usn || !semester || !backlog || !cgpa || !email) {
    return res.status(400).send("All fields are required.");
  }

  try {
    let profile = await Profile.findOne({ usn });
    if (profile) {
      profile.name = name;
      profile.semester = semester;
      profile.backlog = backlog;
      profile.cgpa = cgpa;
      profile.email = email;
      await profile.save();
      return res.status(200).json(profile);
    }

    const newProfile = new Profile({ name, usn, semester, backlog, cgpa, email });
    await newProfile.save();
    res.status(201).json(newProfile);
  } catch (error) {
    console.error("Error saving profile:", error);
    res.status(500).send("Server Error");
  }
});

// Fetch name and usn by USN - For Prefilling Placement Prediction Form
app.get("/api/profile/fetch/:usn", async (req, res) => {
  const { usn } = req.params;
  try {
    const profile = await Profile.findOne({ usn: { $regex: `^${usn}$`, $options: "i" } });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    res.status(200).json({ name: profile.name, usn: profile.usn });
  } catch (error) {
    console.error("Error fetching name and usn:", error);
    res.status(500).send("Server Error");
  }
});

// Placement Status Route
app.get("/api/placement-status/:usn", async (req, res) => {
  const usn = req.params.usn;
  console.log("Checking placement status for USN:", usn);

  try {
    const placed = await PlacedStudent.findOne({ rollNumber: { $regex: `^${usn}$`, $options: "i" } });
    console.log("Found placed student:", placed);
    res.json({ placed: !!placed });
  } catch (error) {
    console.error("Error fetching placement status:", error);
    res.status(500).send("Server Error");
  }
});

// Placed Students Routes

app.post('/api/placedstudents', async (req, res) => {
  const {
    name,
    rollNumber,
    branch,
    cgpa,
    company,
    package: pkg,
    placementDate,
    email,
    phonenumber,
  } = req.body;

  // Validate required fields
  if (
    !name ||
    !rollNumber ||
    !branch ||
    !cgpa ||
    !company ||
    !pkg ||
    !placementDate ||
    !email ||
    !phonenumber
  ) {
    return res.status(400).send("All fields are required.");
  }

  try {
    const newStudent = new PlacedStudent({
      name,
      rollNumber,
      branch,
      cgpa,
      company,
      package: pkg,
      placementDate,
      email,
      phonenumber,
    });

    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (error) {
    console.error("Error saving placed student:", error);
    res.status(500).send("Server Error");
  }
});


app.get("/api/placedstudents", async (req, res) => {
  try {
    const students = await PlacedStudent.find().sort({ placementDate: -1 });
    res.json(students);
  } catch (error) {
    console.error("Error fetching placed students:", error);
    res.status(500).send("Server Error");
  }
});

// Feedback Routes
app.post("/api/feedback", upload.single("file"), async (req, res) => {
  const { companyName, text } = req.body;
  
  if (!companyName || !text) {
    return res.status(400).send("Company name and feedback text are required");
  }

  try {
    let fileURL = null;
    let fileName = null;
    let publicId = null;
    let fileType = null;

    if (req.file) {
      fileURL = req.file.path;
      fileName = req.file.originalname;
      publicId = req.file.public_id;
      fileType = req.file.originalname.split('.').pop().toLowerCase();
    }

    const newFeedback = new Feedback({ 
      companyName, 
      text, 
      fileURL, 
      fileName, 
      publicId,
      fileType 
    });
    await newFeedback.save();
    res.status(201).json(newFeedback);
  } catch (error) {
    console.error("Error saving feedback:", error);
    res.status(500).send("Server Error");
  }
});

app.get("/api/feedback", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ timestamp: -1 });
    res.json(feedbacks);
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    res.status(500).send("Server Error");
  }
});

// Placements Routes
app.post("/api/placements", upload.single("file"), async (req, res) => {
  const { companyName, description } = req.body;
  
  if (!companyName || !description) {
    return res.status(400).send("Company name and description are required");
  }

  try {
    let fileURL = null;
    let fileName = null;
    let publicId = null;
    let fileType = null;

    if (req.file) {
      fileURL = req.file.path;
      fileName = req.file.originalname;
      publicId = req.file.public_id;
      fileType = req.file.originalname.split('.').pop().toLowerCase();
      
      console.log("File uploaded:", {
        url: fileURL,
        publicId: publicId,
        fileName: fileName,
        fileType: fileType
      });
    }

    const newPlacement = new Placement({
      companyName,
      description,
      fileURL,
      fileName,
      publicId,
      fileType
    });
    
    await newPlacement.save();
    console.log("Placement saved:", newPlacement);
    res.status(201).json(newPlacement);
  } catch (error) {
    console.error("Error saving placement:", error);
    res.status(500).send("Server Error");
  }
});

app.get("/api/placements", async (req, res) => {
  try {
    const placements = await Placement.find().sort({ timestamp: -1 });
    res.json(placements);
  } catch (error) {
    console.error("Error fetching placements:", error);
    res.status(500).send("Server Error");
  }
});


/* ------------------ START SERVER ------------------ */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});