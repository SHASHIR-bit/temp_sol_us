const JobPosting = require('../models/JobPosting');
const JobApplication = require('../models/JobApplication');
const { uploadToStorage, resolveFileUrl, deleteFromStorage } = require('../config/supabaseStorage');

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

// Get all active job postings
exports.getPublicJobs = async (req, res) => {
  try {
    const jobs = await JobPosting.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

// Get a single active job posting by ID
exports.getPublicJobById = async (req, res) => {
  try {
    const job = await JobPosting.findById(req.params.id);
    if (!job || !job.isActive) {
      return res.status(404).json({ message: 'Job posting not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching job' });
  }
};

// Submit a job application
exports.submitApplication = async (req, res) => {
  let storedResumeUrl = '';
  try {
    const {
      jobId, firstName, lastName, email, phone, coverLetter,
      title, address, city, state, postalCode,
      experienceData, educationData, isOver18, authorizedToWork, sponsorshipRequired
    } = req.body;

    if (!jobId || !firstName || !lastName || !email || !phone) {
      return res.status(400).json({ message: 'Job ID, name, email, and phone are required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    const job = await JobPosting.findById(jobId);
    if (!job || !job.isActive) {
      return res.status(400).json({ message: 'Job posting is no longer available' });
    }

    let parsedExperience = [];
    let parsedEducation = [];
    try {
      parsedExperience = experienceData ? JSON.parse(experienceData) : [];
      parsedEducation = educationData ? JSON.parse(educationData) : [];
    } catch {
      return res.status(400).json({ message: 'Invalid experience or education format' });
    }

    storedResumeUrl = await uploadToStorage(req.file, 'applications');

    const application = await JobApplication.create({
      jobId,
      firstName,
      lastName,
      email,
      phone,
      title,
      address,
      city,
      state,
      postalCode,
      resumeUrl: storedResumeUrl,
      coverLetter,
      experience: parsedExperience,
      education: parsedEducation,
      isOver18: isOver18 === 'true' || isOver18 === true,
      authorizedToWork: authorizedToWork === 'true' || authorizedToWork === true,
      sponsorshipRequired: sponsorshipRequired === 'true' || sponsorshipRequired === true,
      status: 'Pending'
    });

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    if (storedResumeUrl) {
      await deleteFromStorage(storedResumeUrl);
    }
    console.error(error);
    res.status(500).json({ message: 'Server error submitting application' });
  }
};


// ==========================================
// ADMIN ENDPOINTS
// ==========================================

// Get all job postings (active and inactive)
exports.adminGetJobs = async (req, res) => {
  try {
    const jobs = await JobPosting.find().sort({ createdAt: -1 });
    // Also attach application counts
    const jobsWithCounts = await Promise.all(jobs.map(async (job) => {
      const count = await JobApplication.countDocuments({ jobId: job._id });
      return { ...job.toObject(), applicationCount: count };
    }));
    
    res.json(jobsWithCounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

// Create a new job posting
exports.adminCreateJob = async (req, res) => {
  try {
    const { title, department, location, employmentType, description, requirements } = req.body;

    if (!title?.trim() || !department?.trim() || !location?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Title, department, location, and description are required' });
    }

    const normalizedRequirements = Array.isArray(requirements)
      ? requirements.filter(Boolean)
      : String(requirements || '').split('\n').map(r => r.trim()).filter(Boolean);

    const job = await JobPosting.create({
      title: title.trim(),
      department: department.trim(),
      location: location.trim(),
      employmentType: employmentType || 'Full-time',
      description: description.trim(),
      requirements: normalizedRequirements,
      isActive: true,
      createdBy: req.user.id
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job posting:', error);
    res.status(500).json({ message: 'Server error creating job posting' });
  }
};

// Update a job posting (e.g. mark inactive)
exports.adminUpdateJob = async (req, res) => {
  try {
    const job = await JobPosting.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating job' });
  }
};

// Get all applications for a specific job (or all if no jobId)
exports.adminGetApplications = async (req, res) => {
  try {
    const { jobId } = req.query;
    const filter = jobId ? { jobId } : {};
    
    const applications = await JobApplication.find(filter)
      .populate('jobId', 'title department')
      .sort({ createdAt: -1 });

    const resolvedApplications = await Promise.all(
      applications.map(async (app) => {
        const obj = app.toObject ? app.toObject() : { ...app };
        if (obj.resumeUrl) {
          obj.resumeUrl = await resolveFileUrl(obj.resumeUrl);
        }
        return obj;
      })
    );
      
    res.json(resolvedApplications);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching applications' });
  }
};

// Update application status
exports.adminUpdateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Reviewed', 'Interview', 'Rejected', 'Hired'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status' });
    }
    const application = await JobApplication.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating application status' });
  }
};
