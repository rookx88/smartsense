import multer from 'multer';
import { join } from 'path';
import { mkdirSync, existsSync, unlinkSync } from 'fs';
import sharp from 'sharp';
import dotenv from 'dotenv';

dotenv.config();

const STORAGE_TYPE = process.env.STORAGE_TYPE || 'local';
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Ensure upload directory exists
if (STORAGE_TYPE === 'local') {
  if (!existsSync(UPLOAD_DIR)) {
    mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `report-${uniqueSuffix}-${file.originalname}`);
  },
});

// File filter
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Storage interface (abstracted for future S3/Cloudinary support)
export interface StorageService {
  uploadPhoto(file: Express.Multer.File): Promise<{ url: string; key: string }>;
  deletePhoto(key: string): Promise<void>;
}

class LocalStorageService implements StorageService {
  async uploadPhoto(file: Express.Multer.File): Promise<{ url: string; key: string }> {
    // Process image with sharp (resize, optimize)
    const filename = file.filename;
    const inputPath = file.path;
    const outputPath = join(UPLOAD_DIR, filename);
    
    // Resize and optimize image
    // Note: file.path is set by multer.diskStorage
    if (inputPath) {
      await sharp(inputPath)
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(outputPath);
    } else {
      // Fallback: if path is not available, use the file directly
      // This shouldn't happen with diskStorage, but handle it gracefully
      throw new Error('File path not available');
    }

    // Return URL (in production, this would be a CDN URL)
    const url = `/uploads/${filename}`;
    return { url, key: filename };
  }

  async deletePhoto(key: string): Promise<void> {
    try {
      unlinkSync(join(UPLOAD_DIR, key));
    } catch (error) {
      console.error('Error deleting photo:', error);
    }
  }
}

// Future: S3StorageService, CloudinaryStorageService
export const storageService: StorageService = new LocalStorageService();

