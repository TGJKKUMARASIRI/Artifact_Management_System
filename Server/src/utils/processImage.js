const sharp = require("sharp");
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const fs = require("fs");
const path = require("path");

/**
 * Compress image and add watermark text
 * @param {string} inputPath - Original image path
 * @param {string} outputPath - Output processed image path
 * @returns {Promise<void>}
 */
async function processImage(inputPath, outputPath) {
    try {
        const watermarkText = "Department of National Museum";

        // const image = sharp(inputPath).rotate();
        const rotatedImageBuffer = await sharp(inputPath)
            .rotate() // Rotate first
            .toBuffer(); // Save rotated image to buffer

        // const metadata = await image.metadata();
        const metadata = await sharp(rotatedImageBuffer).metadata();

        // Create the watermark image as text buffer
        const svgText = `
           <svg width="${metadata.width}" height="${metadata.height}">
                <style>
                    .title { fill: white; font-size: ${Math.min(metadata.width / 20, metadata.height / 20)}px; font-weight: bold; font-family: Arial, sans-serif; }
                </style>
                <text x="${metadata.width - 20}" y="${metadata.height - 20}" text-anchor="end" class="title">${watermarkText}</text>
            </svg>
        `;
        const svgBuffer = Buffer.from(svgText);

        await sharp (rotatedImageBuffer)
            .composite([{ input: svgBuffer, gravity: "southeast" }]) // Add watermark
            .jpeg({ quality: 60 }) // Compress to ~2MB (depends on input)
            .toFile(outputPath); // Save to new file
    } catch (error) {
        console.error("Failed to process image:", error);
        throw error;
    }
}

module.exports = { processImage };