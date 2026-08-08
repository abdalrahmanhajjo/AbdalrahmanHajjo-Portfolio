import { uploadBuffer, cloudinaryConfigured } from '../config/cloudinary.js';
import { asyncHandler } from '../middleware/error.js';

// POST /api/upload-image  (protected) — multipart field name: "image".
export const uploadImage = asyncHandler(async (req, res) => {
  if (!cloudinaryConfigured) {
    return res.status(500).json({
      error: 'Image uploads are not configured. Set CLOUDINARY_* env vars.',
    });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided (field "image")' });
  }

  const result = await uploadBuffer(req.file.buffer);
  res.status(201).json({
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  });
});
