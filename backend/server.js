const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const db = require("./config");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/schoolImages", express.static("schoolImages"));

// Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "schoolImages");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const upload = multer({ storage });

// Add School Route
app.post("/api/addSchool", upload.single("image"), (req, res) => {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    if (!req.file) {
        return res.status(400).json({ error: "Image not received by server" });
    }

    const { name, address, city, state, contact, email_id } = req.body;
    const image = req.file.filename;

    const sql = `
        INSERT INTO schools (name, address, city, state, contact, image, email_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [name, address, city, state, contact, image, email_id], (err) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ status: "success" });
    });
});

// Get Schools
app.get("/api/schools", (req, res) => {
    db.query("SELECT * FROM schools ORDER BY id DESC", (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json(result);
    });
});

app.listen(5000, () => console.log("Backend running on port 5000"));
