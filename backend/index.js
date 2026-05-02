import express from 'express';
import nodemailer from 'nodemailer';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Application from './models/Application.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/job-portal')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors());
app.use(express.json());

// Configure Multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Route to send email
app.post('/api/send-email', upload.single('resume'), async (req, res) => {
  const { applicantEmail, hrEmail, position, message, companyName, source, jobUrl } = req.body;
  const resume = req.file;

  if (!applicantEmail || !hrEmail || !position || !message || !resume) {
    return res.status(400).json({ error: 'Missing required fields or resume.' });
  }

  try {
    // 1. Save to MongoDB
    const newApplication = new Application({
      companyName,
      source,
      jobUrl,
      hrEmail,
      applicantEmail,
      position,
      message,
      resumeName: resume.originalname,
    });
    await newApplication.save();

    // 2. Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Or use custom SMTP
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Email options
    const mailOptions = {
      from: `"${position} Applicant" <${process.env.EMAIL_USER}>`,
      to: hrEmail, // Nodemailer handles comma-separated strings automatically
      replyTo: applicantEmail,
      subject: `Job Application: ${position} - ${applicantEmail}`,
      text: message,
      attachments: [
        {
          filename: resume.originalname,
          content: resume.buffer,
        },
      ],
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: 'Failed to send email. Please check server logs.' });
  }
});

// Route to fetch all applications
app.get('/api/applications', async (req, res) => {
  try {
    const applications = await Application.find().sort({ appliedDate: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch applications.' });
  }
});

app.get('/', (req, res) => {
  res.send('Job Apply Portal Backend is running.');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
