import express from "express";
import { authenticateJWT } from "../middleware/authenticateJWT.js";
import pool from "../db.js";
import fs from "fs";
import path from "path";

const router = express.Router();

// ========================
// 🔹 Get All Users (For Admin Dashboard)
// ========================
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        id,
        full_name,
        email,
        role,
        user_type,
        department,
        contact_number,
        birthday,
        profile_picture,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ========================
// 🔹 Assign Role (Testing - No Guard)
// ========================
router.put("/:id/assign-role", authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Allowed roles (admin removed for now)
    const allowedRoles = ["security_staff", "university_member"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const result = await pool.query(
      `UPDATE users 
       SET role = $1 
       WHERE id = $2 
       RETURNING id, full_name, email, role`,
      [role, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: `✅ Role updated to ${role}`,
      user: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error assigning role:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ========================
// 🔹 Delete User (Testing - No Guard)
// ========================
router.delete("/:id", authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;

    // Get profile picture path
    const userRes = await pool.query(
      "SELECT profile_picture FROM users WHERE id=$1",
      [id]
    );

    if (!userRes.rows.length)
      return res.status(404).json({ error: "User not found" });

    const profilePic = userRes.rows[0].profile_picture;

    // Delete user from DB
    await pool.query("DELETE FROM users WHERE id=$1", [id]);

    // Delete profile picture from filesystem (if exists)
    if (profilePic) {
      const absolutePath = path.join(process.cwd(), profilePic);
      fs.access(absolutePath, fs.constants.F_OK, (err) => {
        if (!err) {
          fs.unlink(absolutePath, (unlinkErr) => {
            if (unlinkErr)
              console.error("❌ Error deleting profile picture:", unlinkErr);
          });
        }
      });
    }

    res.json({ message: "✅ User deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting user:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
