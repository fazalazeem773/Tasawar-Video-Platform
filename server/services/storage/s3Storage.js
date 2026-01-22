const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET;
const CDN_URL = process.env.CDN_URL; // CloudFront or other CDN

/**
 * Upload file to S3
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} originalName - Original filename
 * @param {string} folder - Folder path (videos, thumbnails, avatars)
 * @param {string} contentType - MIME type
 * @returns {Promise<{key: string, url: string}>}
 */
const uploadToS3 = async (fileBuffer, originalName, folder, contentType) => {
  const ext = path.extname(originalName);
  const key = `${folder}/${uuidv4()}${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    // Make videos and thumbnails publicly readable
    ACL: folder === 'avatars' ? 'private' : 'public-read'
  });

  await s3Client.send(command);

  // Return CDN URL if available, otherwise S3 URL
  const url = CDN_URL
    ? `${CDN_URL}/${key}`
    : `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { key, url };
};

/**
 * Delete file from S3
 * @param {string} key - S3 object key
 */
const deleteFromS3 = async (key) => {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  });

  await s3Client.send(command);
};

/**
 * Get signed URL for private files
 * @param {string} key - S3 object key
 * @param {number} expiresIn - Expiration time in seconds (default 1 hour)
 */
const getSignedDownloadUrl = async (key, expiresIn = 3600) => {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  });

  return await getSignedUrl(s3Client, command, { expiresIn });
};

/**
 * Generate presigned URL for direct browser upload
 * @param {string} filename - Original filename
 * @param {string} folder - Folder path
 * @param {string} contentType - MIME type
 * @returns {Promise<{uploadUrl: string, key: string, publicUrl: string}>}
 */
const getPresignedUploadUrl = async (filename, folder, contentType) => {
  const ext = path.extname(filename);
  const key = `${folder}/${uuidv4()}${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

  const publicUrl = CDN_URL
    ? `${CDN_URL}/${key}`
    : `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { uploadUrl, key, publicUrl };
};

module.exports = {
  uploadToS3,
  deleteFromS3,
  getSignedDownloadUrl,
  getPresignedUploadUrl,
  s3Client,
  BUCKET_NAME
};
