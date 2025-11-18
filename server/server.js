const express = require('express');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || 
                     file.mimetype === 'application/msword' ||
                     file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

// Initialize SQLite database
const dbPath = path.join(__dirname, 'resumes.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    
    // Create resumes table if it doesn't exist
    db.run(`CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      candidate_name TEXT NOT NULL,
      candidate_email TEXT,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
      } else {
        console.log('Resumes table ready');
      }
    });
  }
});

// Upload endpoint
app.post('/api/upload', upload.single('resume'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const candidateName = req.body.candidateName;
    if (!candidateName) {
      // Delete uploaded file if validation fails
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Candidate name is required' });
    }

    const candidateEmail = req.body.candidateEmail || null;
    const fileName = req.file.originalname;
    const filePath = req.file.path;
    const fileSize = req.file.size;

    // Insert into database
    const sql = `INSERT INTO resumes (candidate_name, candidate_email, file_name, file_path, file_size)
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [candidateName, candidateEmail, fileName, filePath, fileSize], function(err) {
      if (err) {
        console.error('Database error:', err.message);
        // Delete uploaded file if database insert fails
        fs.unlinkSync(filePath);
        return res.status(500).json({ error: 'Failed to save resume to database' });
      }

      res.json({
        success: true,
        message: 'Resume uploaded successfully',
        id: this.lastID,
        candidateName: candidateName,
        candidateEmail: candidateEmail,
        fileName: fileName,
        fileSize: fileSize
      });
    });

  } catch (error) {
    console.error('Upload error:', error);
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Server error during upload' });
  }
});

// Get all resumes endpoint
app.get('/api/resumes', (req, res) => {
  const sql = `SELECT id, candidate_name, candidate_email, file_name, file_size, uploaded_at
               FROM resumes
               ORDER BY uploaded_at DESC`;
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch resumes' });
    }
    res.json({ resumes: rows });
  });
});

// Get single resume endpoint
app.get('/api/resumes/:id', (req, res) => {
  const id = req.params.id;
  const sql = `SELECT * FROM resumes WHERE id = ?`;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch resume' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json(row);
  });
});

// Download resume file endpoint
app.get('/api/resumes/:id/download', (req, res) => {
  const id = req.params.id;
  const sql = `SELECT file_path, file_name FROM resumes WHERE id = ?`;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch resume' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    const filePath = row.file_path;
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    
    res.download(filePath, row.file_name);
  });
});

// Delete resume endpoint
app.delete('/api/resumes/:id', (req, res) => {
  const id = req.params.id;
  const sql = `SELECT file_path FROM resumes WHERE id = ?`;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Failed to fetch resume' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    // Delete file from filesystem
    if (fs.existsSync(row.file_path)) {
      fs.unlinkSync(row.file_path);
    }
    
    // Delete from database
    db.run(`DELETE FROM resumes WHERE id = ?`, [id], (err) => {
      if (err) {
        console.error('Database error:', err.message);
        return res.status(500).json({ error: 'Failed to delete resume' });
      }
      res.json({ success: true, message: 'Resume deleted successfully' });
    });
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Upload endpoint: http://localhost:${PORT}/api/upload`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});

