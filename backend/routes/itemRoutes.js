import express from "express";
import pool from "../db.js";

const router = express.Router();

/**
 * ✅ GET /api/items
 * Fetch all items (optional filters by type, category, user, or status)
 * Example: /api/items?type=lost&category=Electronics
 */
router.get("/", async (req, res) => {
  const { type, category, user_id, status } = req.query;

  try {
    let query = "SELECT * FROM items WHERE 1=1";
    const params = [];

    if (type) {
      params.push(type);
      query += ` AND type = $${params.length}`;
    }

    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    if (user_id) {
      params.push(user_id);
      query += ` AND user_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching items:", err);
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

/**
 * 🔍 SEARCH ROUTE — Find items in security custody (found items)
 * Example: /api/items/search?query=wallet
 * Supports: item name OR student_id (format 123-45678)
 */
router.get("/search", async (req, res) => {
  const { query } = req.query;

  try {
    let sql = `
      SELECT *
      FROM items
      WHERE type = 'found'
      AND status = 'in_security_custody'
    `;
    const params = [];

    // ✅ Optional search filter
    if (query) {
      // Check if query looks like a student ID format (###-#####)
      const isStudentId = /^\d{3}-\d{5}$/.test(query);

      if (isStudentId) {
        params.push(query);
        sql += ` AND student_id = $${params.length}`;
      } else {
        params.push(`%${query}%`);
        sql += ` AND LOWER(name) LIKE LOWER($${params.length})`;
      }
    }

    sql += ` ORDER BY created_at DESC`;

    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error searching items:", err);
    res.status(500).json({ error: "Failed to search items" });
  }
});

/**
 * ✅ GET /api/items/:id
 * Fetch a single item by ID
 */
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("SELECT * FROM items WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error fetching item:", err);
    res.status(500).json({ error: "Failed to fetch item" });
  }
});

/**
 * ✅ POST /api/items
 * Add a new item (admin/manual insert)
 */
router.post("/", async (req, res) => {
  const {
    user_id,
    name,
    description,
    category,
    brand,
    color,
    location,
    type, // 'lost' or 'found'
    image_url,
    student_id,
    department
  } = req.body;

  try {
    const result = await pool.query(
      `
      INSERT INTO items (
        user_id, name, description, category, brand, color, location, type, image_url, student_id, department, status
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,
        CASE WHEN $8 = 'found' THEN 'in_security_custody' ELSE 'reported_lost' END
      )
      RETURNING *;
      `,
      [user_id, name, description, category, brand, color, location, type, image_url, student_id, department]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error adding item:", err);
    res.status(500).json({ error: "Failed to add item" });
  }
});

/**
 * ✅ PUT /api/items/:id
 * Update item details (e.g., status = 'claimed', 'resolved', etc.)
 */
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    name,
    description,
    category,
    brand,
    color,
    location,
    status,
    type,
    image_url
  } = req.body;

  try {
    const result = await pool.query(
      `
      UPDATE items
      SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        brand = COALESCE($4, brand),
        color = COALESCE($5, color),
        location = COALESCE($6, location),
        status = COALESCE($7, status),
        type = COALESCE($8, type),
        image_url = COALESCE($9, image_url),
        updated_at = NOW()
      WHERE id = $10
      RETURNING *;
      `,
      [name, description, category, brand, color, location, status, type, image_url, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Item updated successfully", item: result.rows[0] });
  } catch (err) {
    console.error("❌ Error updating item:", err);
    res.status(500).json({ error: "Failed to update item" });
  }
});

/**
 * ✅ DELETE /api/items/:id
 * Delete an item (admin or item owner only)
 */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("DELETE FROM items WHERE id = $1 RETURNING *", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Item deleted successfully", deletedItem: result.rows[0] });
  } catch (err) {
    console.error("❌ Error deleting item:", err);
    res.status(500).json({ error: "Failed to delete item" });
  }
});

export default router;
