const { S3Client } = require('@aws-sdk/client-s3');
const { S3SyncClient } = require('s3-sync-client');
const path = require('path');
require('dotenv').config();

const fs = require('fs');

const create_backup = async (req, res) => {
    try {
        // Required ENV variables:
        // AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_REGION, S3_BUCKET
        // S3_ENDPOINT (If using Cloudflare R2 or DigitalOcean Spaces)
        
        if (!process.env.AWS_ACCESS_KEY_ID || !process.env.S3_BUCKET) {
            return res.status(400).json({ message: "Cloud storage credentials not configured in .env" });
        }

        const s3Config = {
            region: process.env.S3_REGION || 'auto',
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            }
        };

        if (process.env.S3_ENDPOINT) {
            s3Config.endpoint = process.env.S3_ENDPOINT;
            s3Config.forcePathStyle = true;
        }

        const s3 = new S3Client(s3Config);
        const { sync } = new S3SyncClient({ client: s3 });
        const bucket = process.env.S3_BUCKET;

        const uploadsDir = path.join(__dirname, '../../uploads');
        const dbFile = path.join(__dirname, '../../data/database.sqlite');

        // Sync uploads folder (Incremental, only pushes new/changed files)
        console.log("Starting uploads folder sync...");
        
        const syncOptions = {
            commandInput: (input) => {
                if (!input.ContentLength && input.Body && input.Body.path) {
                    try {
                        const stat = fs.statSync(input.Body.path);
                        return { ContentLength: stat.size };
                    } catch (e) {
                        return {};
                    }
                }
                return {};            }
        };

        await sync(uploadsDir, `s3://${bucket}/uploads`, syncOptions);

        // Sync database file (Overwrites with the latest version)
        console.log("Starting database file sync...");
        await sync(dbFile, `s3://${bucket}/data/database.sqlite`, syncOptions); 
        res.json({ message: "Backup completed successfully!" });
    } catch (error) {
        console.error("Backup failed:", error);
        res.status(500).json({ message: "Failed to upload backup to cloud. Verify credentials.", error: error.message });
    }
};

module.exports = create_backup;