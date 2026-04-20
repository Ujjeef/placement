const express = require('express');
const router = express.Router();
const axios = require('axios');
const {
  getProfile,
  updateProfile,
  uploadResume,
  getEligibleJobs,
  applyForJob,
  withdrawApplication,
  getApplications,
  getDashboard
} = require('../controllers/studentController');
const { protect, authorize, checkStudentVerified, checkNotPlaced } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');
const Job = require('../models/Job');

const AI_BACKEND = process.env.AI_BACKEND_URL || 'http://localhost:8000';

// All routes are protected and only for students
router.use(protect);
router.use(authorize('student'));

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-resume', upload.single('resume'), handleMulterError, uploadResume);

// Dashboard
router.get('/dashboard', getDashboard);

// Job routes
router.get('/eligible-jobs', checkStudentVerified, getEligibleJobs);
router.get('/applications', checkStudentVerified, getApplications);

// Application routes
router.post('/apply/:jobId', checkStudentVerified, checkNotPlaced, applyForJob);
router.put('/withdraw/:jobId', checkStudentVerified, withdrawApplication);

// ── Chat route ────────────────────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  const { message } = req.body;
  res.json({ reply: "You said: " + message });
});

// ── NEW: Learning Roadmap route ───────────────────────────────────────────
// GET /api/student/job-roadmap/:jobId
// Fetches job details from MongoDB, sends to Python AI backend to generate roadmap
router.get('/job-roadmap/:jobId', checkStudentVerified, async (req, res) => {
  try {
    const { jobId } = req.params;
    const studentId = req.user._id.toString();

    // Get job details from DB
    const job = await Job.findById(jobId).populate('company', 'companyName');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Call Python AI backend
    const aiResponse = await axios.post(`${AI_BACKEND}/generate-roadmap`, {
      job_id: jobId,
      job_title: job.jobTitle,
      job_description: job.description || '',
      skills: job.requiredSkills || [],
      student_id: studentId
    }, {
      timeout: 60000 // 60 seconds — AI takes time
    });

    res.json({
      success: true,
      data: {
        jobTitle: job.jobTitle,
        company: job.company?.companyName,
        roadmap: aiResponse.data.roadmap,
        cached: aiResponse.data.cached
      }
    });

  } catch (error) {
    console.error('Roadmap error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate roadmap. Please try again.',
      error: error.message
    });
  }
});

module.exports = router;