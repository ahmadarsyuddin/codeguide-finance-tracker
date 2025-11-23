import { writeFile, mkdir, access } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

// File upload configuration
export const UPLOAD_CONFIG = {
  // Maximum file size: 5MB
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  // Allowed file types
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  // Upload directory
  UPLOAD_DIR: join(process.cwd(), 'public', 'uploads'),
  // Base URL for serving files
  BASE_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  // File path prefix
  FILE_PATH_PREFIX: '/uploads',
} as const;

export interface UploadResult {
  success: boolean;
  url?: string;
  fileName?: string;
  originalFileName?: string;
  fileSize?: number;
  fileType?: string;
  error?: string;
}

export interface FileValidation {
  isValid: boolean;
  error?: string;
}

/**
 * Validate uploaded file
 */
export function validateFile(file: File): FileValidation {
  // Check file type
  if (!UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Invalid file type. Only ${UPLOAD_CONFIG.ALLOWED_TYPES.map(type => type.split('/')[1].toUpperCase()).join(', ')} are allowed`,
    };
  }

  // Check file size
  if (file.size > UPLOAD_CONFIG.MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `File too large. Maximum size is ${Math.round(UPLOAD_CONFIG.MAX_FILE_SIZE / 1024 / 1024)}MB`,
    };
  }

  return { isValid: true };
}

/**
 * Generate unique filename
 */
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now();
  const randomId = uuidv4().substring(0, 8);
  const extension = originalName.split('.').pop() || '';
  return `${timestamp}-${randomId}.${extension}`;
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDirectory(): Promise<void> {
  try {
    await access(UPLOAD_CONFIG.UPLOAD_DIR);
  } catch {
    await mkdir(UPLOAD_CONFIG.UPLOAD_DIR, { recursive: true });
  }
}

/**
 * Upload file to local storage
 */
export async function uploadToLocal(
  file: File,
  filename?: string
): Promise<UploadResult> {
  try {
    // Validate file
    const validation = validateFile(file);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // Generate unique filename if not provided
    const finalFilename = filename || generateUniqueFilename(file.name);
    const filePath = join(UPLOAD_CONFIG.UPLOAD_DIR, finalFilename);

    // Ensure upload directory exists
    await ensureUploadDirectory();

    // Convert file to buffer and write to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Generate public URL
    const publicUrl = `${UPLOAD_CONFIG.BASE_URL}${UPLOAD_CONFIG.FILE_PATH_PREFIX}/${finalFilename}`;

    return {
      success: true,
      url: publicUrl,
      fileName: finalFilename,
      originalFileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    };

  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: 'Failed to upload file',
    };
  }
}

/**
 * Delete file from local storage
 */
export async function deleteLocalFile(filename: string): Promise<boolean> {
  try {
    const filePath = join(UPLOAD_CONFIG.UPLOAD_DIR, filename);
    const { unlink } = await import('fs/promises');
    await unlink(filePath);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}

/**
 * Get file info from filename
 */
export function getFileInfo(filename: string) {
  return {
    url: `${UPLOAD_CONFIG.BASE_URL}${UPLOAD_CONFIG.FILE_PATH_PREFIX}/${filename}`,
    path: join(UPLOAD_CONFIG.UPLOAD_DIR, filename),
    publicPath: `${UPLOAD_CONFIG.FILE_PATH_PREFIX}/${filename}`,
  };
}

// Export default for backward compatibility
export default {
  UPLOAD_CONFIG,
  validateFile,
  generateUniqueFilename,
  ensureUploadDirectory,
  uploadToLocal,
  deleteLocalFile,
  getFileInfo,
};