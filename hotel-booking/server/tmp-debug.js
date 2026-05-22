const path = require('path');
const fs = require('fs');
const BASE_URL = 'http://localhost:3000';

const normalizeImageUrl = (img) => {
  const placeholder = '/assets/images/placeholder-room.svg';
  if (!img) return placeholder;

  // If it's an absolute URL, attempt to validate local file paths
  if (img.startsWith('http')) {
    try {
      const url = new URL(img);
      const isLocal = url.origin === BASE_URL;
      if (isLocal) {
        const fsPath = path.join(__dirname, url.pathname);
        if (fs.existsSync(fsPath)) {
          return img;
        }
        return placeholder;
      }
    } catch {
      return placeholder;
    }
    return img;
  }

  // Relative paths (e.g. /uploads/...) should resolve to local file
  const normalized = img.startsWith('/') ? img : `/${img}`;
  const fsPath = path.join(__dirname, normalized);

  if (fs.existsSync(fsPath)) {
    return `${BASE_URL}${normalized}`;
  }

  return placeholder;
};

const tests = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
  'http://localhost:3000/uploads/images/image-1773427253636-565927906.avif',
  'http://localhost:3000/uploads/images/image-1773331750732-589152943.jpeg',
  '/uploads/images/image-1773331750732-589152943.jpeg',
  'uploads/images/image-1773331750732-589152943.jpeg',
  null,
  ''
];

tests.forEach((t) => {
  console.log(t, '->', normalizeImageUrl(t));
});
