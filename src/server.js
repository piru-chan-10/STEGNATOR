import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STEGNATOR } from "./stegnator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const uploadsDir = path.join(rootDir, "uploads");

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || ".png";
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, unique);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024 },
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(rootDir, "public")));

function safeUnlink(filePath) {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch {
            // ignore cleanup errors
        }
    }
}

app.post("/api/encode", upload.single("image"), async (req, res) => {
    const uploadedPath = req.file?.path;
    let outputPath = null;

    try {
        if (!uploadedPath) {
            return res.status(400).json({ error: "Please upload an image file." });
        }
        const message = req.body?.message ?? "";
        if (!message) {
            return res.status(400).json({ error: "Please enter a message to hide." });
        }

        outputPath = await STEGNATOR.stegnateImage(uploadedPath, message);
        const baseName = path.parse(req.file.originalname).name;
        const downloadName = `${baseName}_stegnated.png`;

        res.download(outputPath, downloadName, (err) => {
            safeUnlink(uploadedPath);
            if (outputPath !== uploadedPath) {
                safeUnlink(outputPath);
            }
            if (err && !res.headersSent) {
                res.status(500).json({ error: "Failed to send encoded image." });
            }
        });
    } catch (err) {
        safeUnlink(uploadedPath);
        if (outputPath && outputPath !== uploadedPath) {
            safeUnlink(outputPath);
        }
        res.status(400).json({ error: err.message || "Encoding failed." });
    }
});

app.post("/api/decode", upload.single("image"), (req, res) => {
    const uploadedPath = req.file?.path;

    try {
        if (!uploadedPath) {
            return res.status(400).json({ error: "Please upload a PNG image to decode." });
        }
        const message = STEGNATOR.decodeImage(uploadedPath);
        res.json({ message });
    } catch (err) {
        res.status(400).json({ error: err.message || "Decoding failed. Make sure this is a valid PNG." });
    } finally {
        safeUnlink(uploadedPath);
    }
});

app.listen(PORT, () => {
    console.log(`STEGNATOR WebApp running at http://localhost:${PORT}`);
});
