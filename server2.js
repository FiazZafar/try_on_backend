


// require("dotenv").config();

// const axios = require("axios");
// const express = require("express");
// const cors = require("cors");
// const multer = require("multer");
// const { Client } = require("@gradio/client");

// const app = express();


// // ======================================================
// // MIDDLEWARE
// // ======================================================

// app.use(cors());
// app.use(express.json());


// // ======================================================
// // MULTER
// // Used by FASHN endpoint
// // ======================================================

// const upload = multer({
//     storage: multer.memoryStorage(),
// });


// // ======================================================
// // HOME
// // ======================================================

// app.get("/", (req, res) => {
//     res.send("TryOn Backend Running");
// });


// // ======================================================
// // FASHN VTON 1.5
// // ======================================================

// async function tryOnWithFashn(personImage, garmentImage) {

//     console.log("Starting FASHN request...");

//     const client = await Client.connect(
//         "fashn-ai/fashn-vton-1.5",
//         {
//             token: process.env.HF_TOKEN,
//         }
//     );

//     const result = await client.predict(
//         "/try_on",
//         {
//             person_image: personImage.buffer,

//             garment_image: garmentImage.buffer,

//             category: "tops",

//             garment_photo_type: "model",

//             num_timesteps: 50,

//             guidance_scale: 1.5,

//             seed: 42,

//             segmentation_free: true,
//         }
//     );

//     console.log(
//         "FASHN raw result:",
//         JSON.stringify(result.data, null, 2)
//     );

//     const output = result.data[0];

//     const imageUrl = output.url;

//     console.log("Downloading FASHN result...");

//     const imageResponse = await axios.get(
//         imageUrl,
//         {
//             responseType: "arraybuffer",
//         }
//     );

//     const imageBase64 = Buffer
//         .from(imageResponse.data)
//         .toString("base64");

//     return `data:image/webp;base64,${imageBase64}`;
// }


// // ======================================================
// // FASHN ENDPOINT
// //
// // POST /api/try-on
// //
// // Body:
// // form-data
// // person  -> File
// // garment -> File
// // ======================================================

// app.post(
//     "/api/try-on",

//     upload.fields([
//         {
//             name: "person",
//             maxCount: 1,
//         },
//         {
//             name: "garment",
//             maxCount: 1,
//         },
//     ]),

//     async (req, res) => {

//         try {

//             console.log("=================================");
//             console.log("FASHN TRY-ON");
//             console.log("=================================");

//             if (
//                 !req.files ||
//                 !req.files.person ||
//                 !req.files.garment
//             ) {
//                 return res.status(400).json({
//                     success: false,
//                     error: "Person and garment images are required.",
//                 });
//             }

//             const personImage = req.files.person[0];

//             const garmentImage = req.files.garment[0];

//             const image = await tryOnWithFashn(
//                 personImage,
//                 garmentImage
//             );

//             res.json({
//                 success: true,
//                 provider: "fashn",
//                 image: image,
//             });

//         }
//         catch (error) {

//             console.error(
//                 "FASHN ERROR:",
//                 error.response?.data || error.message
//             );

//             res.status(500).json({
//                 success: false,
//                 provider: "fashn",
//                 error:
//                     error.response?.data ||
//                     error.message,
//             });
//         }
//     }
// );


// // ======================================================
// // LIGHTX VTO TEST
// //
// // POST /api/try-on-lightx
// //
// // JSON body:
// //
// // {
// //     "personUrl": "https://...",
// //     "garmentUrl": "https://..."
// // }
// //
// // IMPORTANT:
// // LightX currently expects publicly accessible image URLs.
// // We are intentionally NOT adding Cloudinary yet.
// // ======================================================

// app.post(
//     "/api/try-on-lightx",

//     async (req, res) => {

//         try {

//             console.log("=================================");
//             console.log("LIGHTX TRY-ON");
//             console.log("=================================");

//             const {
//                 personUrl,
//                 garmentUrl,
//             } = req.body;


//             // Validate input
//             if (!personUrl || !garmentUrl) {

//                 return res.status(400).json({
//                     success: false,
//                     error:
//                         "personUrl and garmentUrl are required.",
//                 });

//             }


//             // Validate API key
//             if (!process.env.LIGHTX_API_KEY) {

//                 return res.status(500).json({
//                     success: false,
//                     error:
//                         "LIGHTX_API_KEY is missing from .env",
//                 });

//             }


//             console.log(
//                 "Person URL:",
//                 personUrl
//             );

//             console.log(
//                 "Garment URL:",
//                 garmentUrl
//             );


//             console.log(
//                 "Sending request to LightX..."
//             );


//             const response = await axios.post(

//                 "https://api.lightxeditor.com/external/api/v2/aivirtualtryon",

//                 {
//                     imageUrl: personUrl,

//                     styleImageUrl: garmentUrl,
//                 },

//                 {
//                     headers: {
//                         "Content-Type":
//                             "application/json",

//                         "x-api-key":
//                             process.env.LIGHTX_API_KEY,
//                     },
//                 }
//             );


//             console.log(
//                 "LightX raw response:"
//             );

//             console.log(
//                 JSON.stringify(
//                     response.data,
//                     null,
//                     2
//                 )
//             );


//             // For the FIRST test we return
//             // the complete LightX response.
//             //
//             // Once we confirm the exact response
//             // structure, we will extract the result URL.

//             res.json({

//                 success: true,

//                 provider: "lightx",

//                 result: response.data,

//             });

//         }
//         catch (error) {

//             console.error(
//                 "LIGHTX ERROR:"
//             );

//             console.error(
//                 error.response?.data ||
//                 error.message
//             );


//             res.status(500).json({

//                 success: false,

//                 provider: "lightx",

//                 error:
//                     error.response?.data ||
//                     error.message,

//             });
//         }
//     }
// );


// // ======================================================
// // SERVER
// // ======================================================

// app.listen(
//     3000,
//     "0.0.0.0",
//     () => {

//         console.log(
//             "================================="
//         );

//         console.log(
//             "TryOn Backend Running"
//         );

//         console.log(
//             "Port: 3000"
//         );

//         console.log(
//             "================================="
//         );

//     }
// );
