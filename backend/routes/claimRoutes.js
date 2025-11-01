import express from "express";
import pool from "../db.js";

const router = express.Router();

/**
 * @route POST /api/claims
 * @desc Create a new claim request
 */
router.post("/", async (req, res) => {
  try {
    const { user_id, item_id, notification_id } = req.body;

    if (!user_id || !item_id || !notification_id) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Prevent duplicate claim
    const existingClaim = await pool.query(
      "SELECT * FROM claims WHERE user_id = $1 AND item_id = $2",
      [user_id, item_id]
    );

    if (existingClaim.rows.length > 0) {
      return res.status(409).json({ message: "Claim already exists" });
    }

    // Insert new claim
    const result = await pool.query(
      `INSERT INTO claims (user_id, item_id, notification_id, status, created_at)
       VALUES ($1, $2, $3, 'pending', NOW())
       RETURNING *`,
      [user_id, item_id, notification_id]
    );

    // Update item's user_claim_status
    await pool.query(
      `UPDATE items SET user_claim_status = 'pending_claim', updated_at = NOW() WHERE id = $1`,
      [item_id]
    );

    res.status(201).json({
      message: "Claim request created successfully",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error("❌ Error creating claim:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

/**
 * @route GET /api/claims/:user_id
 * @desc Fetch all claims for a specific user
 */
router.get("/:user_id", async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT * FROM claims WHERE user_id = $1 ORDER BY created_at DESC`,
      [user_id]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching claims:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route GET /api/claims/security/all
 * @desc Fetch all claim requests for the security dashboard
 */
router.get("/security/all", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.id AS claim_id,
        c.status,
        c.created_at,
        u.full_name AS claimant_name,
        u.email AS claimant_email,
        i.id AS item_id,
        i.type AS item_type,
        i.category AS item_category,
        i.image_url AS item_image,
        n.id AS notification_id
      FROM claims c
      JOIN users u ON c.user_id = u.id
      JOIN items i ON c.item_id = i.id
      JOIN notifications n ON c.notification_id = n.id
      ORDER BY c.created_at DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching claims for security dashboard:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

/**
 * @route GET /api/claims/item/:item_id
 * @desc Fetch all claims related to a specific item (for claim modal)
 */
router.get("/item/:item_id", async (req, res) => {
  try {
    const { item_id } = req.params;

    const result = await pool.query(
      `
      SELECT 
        c.id AS claim_id,
        c.status,
        c.created_at,
        u.full_name AS claimant_name,
        u.email AS claimant_email,
        u.contact_number AS claimant_contact,
        u.department AS claimant_department
      FROM claims c
      JOIN users u ON c.user_id = u.id
      WHERE c.item_id = $1
      ORDER BY c.created_at DESC
      `,
      [item_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No claims found for this item" });
    }

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching claims for item:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

/**
 * @route PUT /api/claims/:claim_id/approve
 * @desc Approve a claim request
 */
router.put("/:claim_id/approve", async (req, res) => {
  try {
    const { claim_id } = req.params;

    const result = await pool.query(
      `UPDATE claims SET status = 'approved', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [claim_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Claim not found" });
    }

    const claim = result.rows[0];

    // Sync item's user_claim_status
    await pool.query(
      `UPDATE items SET user_claim_status = 'confirmed_claim', updated_at = NOW() WHERE id = $1`,
      [claim.item_id]
    );

    res.status(200).json({ message: "Claim approved", claim });
  } catch (error) {
    console.error("❌ Error approving claim:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

/**
 * @route PUT /api/claims/:claim_id/reject
 * @desc Reject a claim request
 */
router.put("/:claim_id/reject", async (req, res) => {
  try {
    const { claim_id } = req.params;

    const result = await pool.query(
      `UPDATE claims SET status = 'rejected', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [claim_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Claim not found" });
    }

    const claim = result.rows[0];

    // Sync item's user_claim_status
    await pool.query(
      `UPDATE items SET user_claim_status = 'rejected_claim', updated_at = NOW() WHERE id = $1`,
      [claim.item_id]
    );

    res.status(200).json({ message: "Claim rejected", claim });
  } catch (error) {
    console.error("❌ Error rejecting claim:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

/**
 * @route GET /api/claims/pending/count
 * @desc Get number of pending claims for dashboard badge
 */
router.get("/pending/count", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS pending_count FROM claims WHERE status = 'pending'`
    );

    res
      .status(200)
      .json({ pending_count: parseInt(result.rows[0].pending_count) });
  } catch (error) {
    console.error("❌ Error fetching pending claims count:", error);
    res.status(500).json({ message: "Server error", error });
  }
});

export default router;
