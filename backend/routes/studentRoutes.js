const express = require('express');
const router = express.Router();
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

// All routes are protected and only for students
router.use(protect);
router.use(authorize('student'));

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-resume', upload.single('resume'), handleMulterError, uploadResume);

// Dashboard
router.get('/dashboard', getDashboard);



// Job routes - require verification
router.get('/eligible-jobs', checkStudentVerified, getEligibleJobs);
router.get('/applications', checkStudentVerified, getApplications);

// Application routes - require verification and not placed check
router.post('/apply/:jobId', checkStudentVerified, checkNotPlaced, applyForJob);
router.put('/withdraw/:jobId', checkStudentVerified, withdrawApplication);
//chat routes

router.post('/chat', async (req, res) => {
  const { message } = req.body;

  console.log("📩 Chat message:", message);

  // ✅ TEMP RESPONSE (test first)
  res.json({
      reply: "You said: " + message
  });
});

module.exports = router;
