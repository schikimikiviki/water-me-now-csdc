import { useState, useEffect } from 'react';
import { pathToUploads } from '../../helpers/constants';
import './MediaImage.css';

/**
 * Renders an uploaded image (backend filename string or local File preview),
 * or a clean Vintage 70s fallback frame (ready for Vicy's 320×260 px default
 * illustration) when no image was uploaded or loading fails.
 */
function MediaImage({
  imageFile,
  alt,
  className = '',
  label = 'No image',
  width = 250,
  height = 300,
}) {
  const [hasError, setHasError] = useState(false);
  const [objectUrl, setObjectUrl] = useState(null);

  useEffect(() => {
    setHasError(false);

    if (imageFile instanceof File) {
      const url = URL.createObjectURL(imageFile);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }

    setObjectUrl(null);
    return undefined;
  }, [imageFile]);

  const src =
    imageFile instanceof File
      ? objectUrl
      : imageFile && String(imageFile).trim()
      ? pathToUploads + imageFile
      : null;

  if (!src || hasError) {
    return (
      <div
        className={`media-fallback ${className}`}
        style={{ width, height }}
        role='img'
        aria-label={alt ? `${alt} (no image)` : label}
      >
        {/* Future Vicy asset: 320×260 px default fallback illustration */}
        <span className='media-fallback-label'>{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}

export default MediaImage;
