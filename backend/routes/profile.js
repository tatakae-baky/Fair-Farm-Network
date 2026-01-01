import express from "express";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Get current user's profile
router.get("/", protect, async (req, res) => {
  try {
    const profile = await pool.query(
      `SELECT p.*, u.role 
       FROM profiles p 
       JOIN users u ON p.user_id = u.id 
       WHERE p.user_id = $1`,
      [req.user.id]
    );

    if (profile.rows.length === 0) {
      return res.status(404).json({ 
        message: "Profile not found",
        hasProfile: false 
      });
    }

    res.json({
      hasProfile: true,
      profile: profile.rows[0]
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create profile
router.post("/", protect, async (req, res) => {
  try {
    const {
      full_name,
      phone_number,
      district,
      address,
      farm_name,
      farm_type,
      farm_size,
      preferred_delivery_time,
    } = req.body;

    // Check if profile already exists
    const existingProfile = await pool.query(
      "SELECT * FROM profiles WHERE user_id = $1",
      [req.user.id]
    );

    if (existingProfile.rows.length > 0) {
      return res.status(400).json({ message: "Profile already exists" });
    }

    // Validate required fields based on role
    if (!full_name || !phone_number || !district || !address) {
      return res.status(400).json({ 
        message: "Please provide all required fields" 
      });
    }

    // If farmer, require farm details
    if (req.user.role === 'farmer' && (!farm_name || !farm_type)) {
      return res.status(400).json({ 
        message: "Farmers must provide farm name and type" 
      });
    }

    // Determine if profile is complete
    const profile_completed = req.user.role === 'farmer' 
      ? !!(full_name && phone_number && district && address && farm_name && farm_type)
      : !!(full_name && phone_number && district && address);

    const newProfile = await pool.query(
      `INSERT INTO profiles 
       (user_id, full_name, phone_number, district, address, 
        farm_name, farm_type, farm_size, preferred_delivery_time, profile_completed) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [
        req.user.id,
        full_name,
        phone_number,
        district,
        address,
        farm_name || null,
        farm_type || null,
        farm_size || null,
        preferred_delivery_time || null,
        profile_completed
      ]
    );

    res.status(201).json({
      message: "Profile created successfully",
      profile: newProfile.rows[0],
    });
  } catch (error) {
    console.error("Error creating profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update profile
router.put("/", protect, async (req, res) => {
  try {
    const {
      full_name,
      phone_number,
      district,
      address,
      farm_name,
      farm_type,
      farm_size,
      preferred_delivery_time,
    } = req.body;

    // Check if profile exists
    const existingProfile = await pool.query(
      "SELECT * FROM profiles WHERE user_id = $1",
      [req.user.id]
    );

    if (existingProfile.rows.length === 0) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Determine if profile is complete after update
    const profile_completed = req.user.role === 'farmer' 
      ? !!(full_name && phone_number && district && address && farm_name && farm_type)
      : !!(full_name && phone_number && district && address);

    const updatedProfile = await pool.query(
      `UPDATE profiles 
       SET full_name = $1, 
           phone_number = $2, 
           district = $3, 
           address = $4,
           farm_name = $5, 
           farm_type = $6, 
           farm_size = $7, 
           preferred_delivery_time = $8,
           profile_completed = $9,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $10 
       RETURNING *`,
      [
        full_name,
        phone_number,
        district,
        address,
        farm_name || null,
        farm_type || null,
        farm_size || null,
        preferred_delivery_time || null,
        profile_completed,
        req.user.id,
      ]
    );

    res.json({
      message: "Profile updated successfully",
      profile: updatedProfile.rows[0],
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get profile by user ID (for viewing other users' public info)
router.get("/:userId", protect, async (req, res) => {
  try {
    const profile = await pool.query(
      `SELECT p.full_name, p.district, p.farm_name, p.farm_type, 
              p.is_verified, u.role
       FROM profiles p 
       JOIN users u ON p.user_id = u.id 
       WHERE p.user_id = $1`,
      [req.params.userId]
    );

    if (profile.rows.length === 0) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(profile.rows[0]);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
