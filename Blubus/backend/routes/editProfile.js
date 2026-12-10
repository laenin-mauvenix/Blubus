// routes/editProfile.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Storage config: keep original extension; name per user_id + timestamp
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(__dirname, '..', 'uploads', 'profile_photos');
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const userId = req.body.user_id || 'unknown';
    cb(null, `user_${userId}_${Date.now()}${ext}`);
  }
});

// Accept only images up to ~3MB
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /jpeg|jpg|png|webp/i.test(path.extname(file.originalname));
    if (!ok) return cb(new Error('Only JPG/PNG/WebP images are allowed'));
    cb(null, true);
  }
});

router.put('/', upload.single('photo'), async (req, res) => {
	console.log("Route reached");

    console.log("Body:", req.body);
	
	console.log("File:", req.file);
  // For text fields sent alongside multipart/form-data
  const { user_id, first_name, last_name, address, photo_action } = req.body;

  // photo_action: 'keep' | 'remove' | 'replace' (when new file provided, we treat as replace)
  // if file is provided => treat as replace
  const hasNewFile = !!req.file;

  try {
    // Get the existing photo_url to delete old file when replacing/removing
    const { rows: existingRows } = await pool.query(
      `SELECT photo_url FROM user_details WHERE user_id = $1`,
      [user_id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    const oldPhotoUrl = existingRows[0].photo_url;

    let newPhotoUrl = oldPhotoUrl;

    // If remove
    if (photo_action === 'remove') {
      if (oldPhotoUrl && oldPhotoUrl.startsWith('/uploads/')) {
        const abs = path.join(__dirname, '..', oldPhotoUrl);
        fs.existsSync(abs) && fs.unlinkSync(abs);
      }
      newPhotoUrl = null;
    }

    // If replace (file uploaded)
    if (hasNewFile) {
      // delete old if stored locally
      if (oldPhotoUrl && oldPhotoUrl.startsWith('/uploads/')) {
        const abs = path.join(__dirname, '..', oldPhotoUrl);
        fs.existsSync(abs) && fs.unlinkSync(abs);
      }
      // Store new as server path served by express: `/uploads/profile_photos/...`
      newPhotoUrl = `/uploads/profile_photos/${req.file.filename}`;
    }

    const updateQuery = `
      UPDATE user_details
      SET first_name = $1,
          last_name = $2,
          address = $3,
		  photo_url = $4,
          last_updated_dttm = CURRENT_TIMESTAMP
      WHERE user_id = $5
      RETURNING id, user_id, first_name, last_name, address, mobile, email, dob, gender, user_role, photo_url
    `;

    const { rows } = await pool.query(updateQuery, [
      first_name,
      last_name,
      address,
      newPhotoUrl,
      user_id
    ]);
	
	console.log(rows);
	
	

    res.json({
      message: 'Profile updated successfully',
      user: rows[0]
    });
  } catch (err) {
    console.error("Edit Profile Error:", err);
	console.error(err.stack);
    // If multer saved a file but we failed later, try cleanup
    if (req.file) {
      const f = path.join(__dirname, '..', 'uploads', 'profile_photos', req.file.filename);
      fs.existsSync(f) && fs.unlinkSync(f);
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
