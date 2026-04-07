const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const ALGORITHM = "aes-256-cbc";
const SECRET_KEY = crypto.scryptSync(process.env.ENCRYPTION_KEY, "salt", 32);
const IV_LENGTH = 16; 

// Encrypt File
const encryptFile = (filePath) => {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

    const fileData = fs.readFileSync(filePath);
    const encryptedData = Buffer.concat([cipher.update(fileData), cipher.final()]);

    const encryptedFilePath = path.join(__dirname, "../uploads", path.basename(filePath) + ".enc");
    fs.writeFileSync(encryptedFilePath, Buffer.concat([iv, encryptedData])); 

    return encryptedFilePath;
};

// Decrypt File
const decryptFile = (encryptedFilePath) => {
    const encryptedData = fs.readFileSync(encryptedFilePath);
    const iv = encryptedData.slice(0, IV_LENGTH);
    const encryptedContent = encryptedData.slice(IV_LENGTH);

    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    const decryptedData = Buffer.concat([decipher.update(encryptedContent), decipher.final()]);

    return decryptedData;
};

module.exports = { encryptFile, decryptFile };
