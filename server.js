require("dotenv").config();

const axios = require("axios");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { Client } = require("@gradio/client");

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({
    storage: multer.memoryStorage(),
});

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "TryOn Backend Running",
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "healthy",
    });
});

app.post(
    "/api/try-on",
    upload.fields([
        {
            name: "person",
            maxCount: 1,
        },
        {
            name: "garment",
            maxCount: 1,
        },
    ]),
    async (req, res) => {
        try {
            console.log("Starting FASHN request");

            if (!req.files?.person?.[0]) {
                return res.status(400).json({
                    success: false,
                    error: "Person image is required",
                });
            }

            if (!req.files?.garment?.[0]) {
                return res.status(400).json({
                    success: false,
                    error: "Garment image is required",
                });
            }

            const personImage = req.files.person[0];
            const garmentImage = req.files.garment[0];

            const client = await Client.connect(
                "fashn-ai/fashn-vton-1.5",
                {
                    token: process.env.HF_TOKEN,
                }
            );

            const result = await client.predict(
                "/try_on",
                {
                    person_image: personImage.buffer,
                    garment_image: garmentImage.buffer,
                    category: "tops",
                    garment_photo_type: "model",
                    num_timesteps: 50,
                    guidance_scale: 1.5,
                    seed: 42,
                    segmentation_free: true,
                }
            );

            const output = result.data[0];
            const imageUrl = output.url;

            const imageResponse = await axios.get(
                imageUrl,
                {
                    responseType: "arraybuffer",
                }
            );

            const imageBase64 = Buffer
                .from(imageResponse.data)
                .toString("base64");

            return res.json({
                success: true,
                image: `data:image/webp;base64,${imageBase64}`,
            });

        } catch (error) {
            console.error("Try-on error:", error);

            return res.status(500).json({
                success: false,
                error: error.message || "Try-on failed",
            });
        }
    }
);

module.exports = app;

// Local development only
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
}