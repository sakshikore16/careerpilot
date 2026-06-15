import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Detect if Cloudinary credentials are mock/placeholder
const isMockCloudinary = 
  !process.env.CLOUDINARY_CLOUD_NAME || 
  process.env.CLOUDINARY_CLOUD_NAME === 'mock_cloud' ||
  process.env.CLOUDINARY_CLOUD_NAME.startsWith('mock');

if (!isMockCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

/**
 * Uploads a file buffer to Cloudinary or falls back to local storage if mock configurations are active
 * @param {Object} file Multer file object
 * @returns {Promise<Object>} { url, publicId }
 */
export const uploadResumeFile = async (file) => {
  if (isMockCloudinary) {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const uniqueFilename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    const filePath = path.join(uploadDir, uniqueFilename);
    
    fs.writeFileSync(filePath, file.buffer);

    const port = process.env.PORT || 5005;
    const localUrl = `http://localhost:${port}/uploads/${uniqueFilename}`;
    return {
      url: localUrl,
      publicId: `local-${uniqueFilename}`
    };
  } else {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: 'raw', folder: 'careerpilot_resumes' },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  }
};

/**
 * Deletes a file either locally or from Cloudinary
 * @param {string} publicId
 */
export const deleteResumeFile = async (publicId) => {
  if (publicId.startsWith('local-')) {
    const filename = publicId.replace('local-', '');
    const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } else if (!isMockCloudinary) {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
  }
};

/**
 * Uploads a project screenshot image buffer
 * @param {Object} file Multer file object
 * @returns {Promise<Object>} { url, publicId }
 */
export const uploadProjectImage = async (file) => {
  if (isMockCloudinary) {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const uniqueFilename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    const filePath = path.join(uploadDir, uniqueFilename);
    
    fs.writeFileSync(filePath, file.buffer);

    const port = process.env.PORT || 5005;
    const localUrl = `http://localhost:${port}/uploads/${uniqueFilename}`;
    return {
      url: localUrl,
      publicId: `local-${uniqueFilename}`
    };
  } else {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: 'image', folder: 'careerpilot_projects' }, // IMAGE resource type
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  }
};

/**
 * Deletes a project screenshot image
 * @param {string} publicId
 */
export const deleteProjectImage = async (publicId) => {
  if (publicId.startsWith('local-')) {
    const filename = publicId.replace('local-', '');
    const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } else if (!isMockCloudinary) {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  }
};
