// Resolve a stored image reference to a usable URL.
// - Absolute URLs (Cloudinary uploads, data URIs) are used as-is.
// - Relative paths (the original bundled images in /public) get the Vite base.
export function resolveImage(src) {
  if (!src) return '';
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:')) return src;
  return `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`;
}
