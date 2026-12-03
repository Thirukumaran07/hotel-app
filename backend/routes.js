const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pool = require("./db");

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, "uploads"),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname).toLowerCase());
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext) && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only jpg, png and webp images are allowed"));
    }
  },
});

function uploadImage(req, res, next) {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
}

function deleteImage(imagePath) {
  if (!imagePath) return;
  fs.unlink(path.join(__dirname, imagePath), (err) => {
    if (err) console.log("Could not delete image", err.message);
  });
}

function validate(body) {
  const { title, description, latitude, longitude, price } = body;

  if (!title || !title.trim()) return "Title is required";
  if (title.trim().length > 100) return "Title is too long";
  if (!description || !description.trim()) return "Description is required";
  if (!latitude || isNaN(latitude) || latitude < -90 || latitude > 90)
    return "Latitude must be between -90 and 90";
  if (!longitude || isNaN(longitude) || longitude < -180 || longitude > 180)
    return "Longitude must be between -180 and 180";
  if (!price || isNaN(price) || price <= 0 || price > 1000000)
    return "Price must be between 1 and 1000000";

  return null;
}

router.get("/", async (req, res) => {
  try {
    const { title, minPrice, maxPrice } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 5, 50);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    let where = " WHERE 1=1";
    const values = [];

    if (title) {
      values.push("%" + title + "%");
      where += ` AND title ILIKE $${values.length}`;
    }
    if (minPrice && !isNaN(minPrice)) {
      values.push(minPrice);
      where += ` AND price >= $${values.length}`;
    }
    if (maxPrice && !isNaN(maxPrice)) {
      values.push(maxPrice);
      where += ` AND price <= $${values.length}`;
    }

    const countResult = await pool.query("SELECT COUNT(*) FROM hotels" + where, values);

    const sql =
      "SELECT * FROM hotels" + where +
      ` ORDER BY id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
    const result = await pool.query(sql, [...values, limit, offset]);

    res.json({
      hotels: result.rows,
      total: Number(countResult.rows[0].count),
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.param("id", (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    return res.status(404).json({ message: "Hotel not found" });
  }
  next();
});

router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM hotels WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", uploadImage, async (req, res) => {
  const imagePath = req.file ? "/uploads/" + req.file.filename : null;
  try {
    let error = validate(req.body || {});
    if (!error && !req.file) error = "Image is required";

    if (error) {
      deleteImage(imagePath);
      return res.status(400).json({ message: error });
    }

    const { title, description, latitude, longitude, price } = req.body;
    const result = await pool.query(
      `INSERT INTO hotels (title, description, latitude, longitude, price, image)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title.trim(), description.trim(), latitude, longitude, price, imagePath]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.log(err);
    deleteImage(imagePath);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", uploadImage, async (req, res) => {
  const newImage = req.file ? "/uploads/" + req.file.filename : null;
  try {
    const error = validate(req.body || {});
    if (error) {
      deleteImage(newImage);
      return res.status(400).json({ message: error });
    }

    const old = await pool.query("SELECT image FROM hotels WHERE id = $1", [req.params.id]);
    if (old.rows.length === 0) {
      deleteImage(newImage);
      return res.status(404).json({ message: "Hotel not found" });
    }

    const { title, description, latitude, longitude, price } = req.body;
    const result = await pool.query(
      `UPDATE hotels SET title = $1, description = $2, latitude = $3,
       longitude = $4, price = $5, image = $6 WHERE id = $7 RETURNING *`,
      [title.trim(), description.trim(), latitude, longitude, price,
       newImage || old.rows[0].image, req.params.id]
    );

    if (newImage) deleteImage(old.rows[0].image);

    res.json(result.rows[0]);
  } catch (err) {
    console.log(err);
    deleteImage(newImage);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM hotels WHERE id = $1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    if (req.query.deleteImage !== "false") {
      deleteImage(result.rows[0].image);
    }
    res.json({ message: "Hotel deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
