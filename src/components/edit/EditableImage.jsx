import React, { useRef, useState } from 'react';
import { FaCamera, FaSpinner } from 'react-icons/fa';
import { useEditMode } from '../../context/EditModeContext';
import { api } from '../../api/client';
import { resolveImage } from '../../utils/resolveImage';

/**
 * Inline-editable image. Shows the picture normally; in edit mode an overlay
 * button opens a file picker, uploads to Cloudinary, and reports the new URL
 * via onChange. Keeps whatever <img> props (className, width, alt…) you pass.
 */
export default function EditableImage({
  src,
  alt = '',
  onChange,
  className = '',
  wrapClassName = '',
  ...imgProps
}) {
  const { editMode } = useEditMode();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const pickFile = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      onChange?.(url);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const img = (
    <img src={resolveImage(src)} alt={alt} className={className} {...imgProps} />
  );

  if (!editMode) return img;

  return (
    <div className={`editable-image ${wrapClassName}`}>
      {img}
      <button
        type="button"
        className="editable-image-btn"
        onClick={pickFile}
        disabled={uploading}
        aria-label="Replace image"
      >
        {uploading ? <FaSpinner className="spin" /> : <FaCamera />}
        <span>{uploading ? 'Uploading…' : 'Replace'}</span>
      </button>
      {error && <span className="editable-image-error">{error}</span>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFile}
      />
    </div>
  );
}
