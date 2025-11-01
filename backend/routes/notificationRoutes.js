import express from "express";
import pool from "../db.js";

const router = express.Router();

/**
 * ✅ GET /api/notifications/:user_id
 * Fetch all notifications for a user with matched item details.
 * Handles both General Items and Student ID categories.
 */
router.get("/:user_id", async (req, res) => {
  const { user_id } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT 
        n.id,
        n.user_id,
        n.item_id,
        n.match_id,
        n.category,
        n.type,
        n.is_read,
        n.created_at,

        -- User's own reported item
        i.name AS item_name,
        i.brand,
        i.color,
        i.location AS item_location,
        i.type AS item_type,
        i.image_url AS item_image_url,
        i.student_id AS item_student_id,

        -- Matched (opposite) item
        matched_i.name AS matched_item_name,
        matched_i.type AS matched_type,
        matched_i.image_url AS matched_image_url,
        matched_i.status AS matched_status,
        matched_i.student_id AS matched_student_id,
        matched_i.location AS matched_location,

        -- 🎯 Display fields based on category (Student ID or General)
        CASE
          WHEN LOWER(n.category) = 'id' THEN matched_i.image_url
          ELSE matched_i.image_url
        END AS display_image,

        CASE
          WHEN LOWER(n.category) = 'id' THEN matched_i.name
          ELSE matched_i.name
        END AS display_name,

        CASE
          WHEN LOWER(n.category) = 'id' THEN matched_i.student_id
          ELSE NULL
        END AS display_student_id

      FROM notifications n
      LEFT JOIN items i ON n.item_id = i.id
      LEFT JOIN matches m ON n.match_id = m.id
      LEFT JOIN items matched_i 
        ON (
          CASE 
            WHEN i.type = 'lost' THEN m.found_item_id
            ELSE m.lost_item_id
          END = matched_i.id
        )
      WHERE n.user_id = $1
      ORDER BY n.created_at DESC;
      `,
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching notifications:", err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

/**
 * ✅ PUT /api/notifications/:id/read
 * Mark notification as read
 */
router.put("/:id/read", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ message: "Notification marked as read", notification: result.rows[0] });
  } catch (err) {
    console.error("❌ Error marking notification as read:", err);
    res.status(500).json({ error: "Failed to update notification" });
  }
});

/**
 * 🆕 PUT /api/notifications/:id/claim
 * Allows user to initiate a claim directly from their notification
 * and emits a Socket.IO event to the security dashboard
 */
router.put("/:id/claim", async (req, res) => {
  const { id } = req.params; // notification ID
  const { claimant_id } = req.body;

  try {
    // ✅ Validate claimant_id
    if (!claimant_id) {
      return res.status(400).json({ message: "Claimant ID is required" });
    }

    // ✅ Find related item from the notification
    const notification = await pool.query(
      `SELECT item_id FROM notifications WHERE id = $1`,
      [id]
    );

    if (notification.rowCount === 0) {
      return res.status(404).json({ message: "Notification not found" });
    }

    const itemId = notification.rows[0].item_id;

    // ✅ Update item’s claim status
    const result = await pool.query(
      `
      UPDATE items
      SET user_claim_status = 'pending_claim',
          claimant_id = $1,
          updated_at = NOW()
      WHERE id = $2
      RETURNING *;
      `,
      [claimant_id, itemId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    const updatedItem = result.rows[0];

    // ✅ Fetch claimant info
    const claimantRes = await pool.query(
      `SELECT id, full_name, email FROM users WHERE id = $1`,
      [claimant_id]
    );

    const claimant = claimantRes.rowCount ? claimantRes.rows[0] : null;

    // ✅ Log for debugging
    console.log(`➡️ Claim request from claimant ${claimant_id} for item ${itemId}`);

    // ✅ Emit real-time update to the Security Dashboard
    const io = req.app.get("io");
    if (io) {
      io.emit("claimStatusUpdated", {
        item_id: updatedItem.id,
        user_claim_status: updatedItem.user_claim_status,
        claimant_id: updatedItem.claimant_id,
        claimant_name: claimant?.full_name || "Unknown",
        claimant_email: claimant?.email || null,
        claimant_student_id: claimant?.student_id || null,
        student_id: updatedItem.student_id || null, // ✅ Include student_id if the item is an ID
      });
    }

    res.status(200).json({
      message: "Claim initiated successfully via notification",
      item: updatedItem,
      claimant,
    });
  } catch (err) {
    console.error("❌ Error initiating claim from notification:", err);
    res.status(500).json({ error: "Failed to initiate claim" });
  }
});

export default router;
