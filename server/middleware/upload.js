const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { imagesDir, booksDir, brochuresDir, nptelDir } = require('../utils/storageConfig');

// ── Disk storage for images (saved directly on GoDaddy) ──────────────────────
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) => {
    const clean = (file.originalname || 'image.jpg')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_');
    const ext = path.extname(clean) || '.jpg';
    const base = path.basename(clean, ext);
    cb(null, `${base}_${Date.now()}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed'), false);
  }
};

// ── Disk storage for brochures (saved directly on GoDaddy) ───────────────────
const brochureStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, brochuresDir),
  filename: (req, file, cb) => {
    const clean = (file.originalname || 'brochure.pdf')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_');
    const ext = path.extname(clean) || '.pdf';
    const base = path.basename(clean, ext);
    cb(null, `${base}_${Date.now()}${ext}`);
  },
});

const brochureFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf' || file.originalname.match(/\.pdf$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for brochures'), false);
  }
};

// ── Disk storage for books & study notes (saved directly on GoDaddy) ────────
const bookStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, booksDir),
  filename: (req, file, cb) => {
    const rawName = file.originalname || 'document.pdf';
    const ext = path.extname(rawName).toLowerCase() || '.pdf';
    const cleanBase = path
      .basename(rawName, path.extname(rawName))
      .replace(/(\.docx|\.pdf|\.doc|\.epub|\.zip)+$/gi, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'document';
    cb(null, `${cleanBase}_${Date.now()}${ext}`);
  },
});

const bookFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/epub+zip',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
  ];
  if (allowed.includes(file.mimetype) || file.originalname.match(/\.(pdf|epub|doc|docx|zip)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Allowed formats for books: PDF, EPUB, DOC, DOCX, ZIP'), false);
  }
};

const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
});

const uploadBrochure = multer({
  storage: brochureStorage,
  fileFilter: brochureFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

const uploadBook = multer({
  storage: bookStorage,
  fileFilter: bookFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

// ── Disk storage for NPTEL & student certificates ────────────────────────────
const nptelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(nptelDir)) {
      try { fs.mkdirSync(nptelDir, { recursive: true }); } catch (_) {}
    }
    cb(null, nptelDir);
  },
  filename: (req, file, cb) => {
    const rawName = file.originalname || 'certificate.pdf';
    const ext = path.extname(rawName).toLowerCase() || '.pdf';
    const cleanBase = path
      .basename(rawName, path.extname(rawName))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'certificate';
    cb(null, `nptel_${cleanBase}_${Date.now()}${ext}`);
  },
});

const nptelCertFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype) || file.originalname.match(/\.(pdf|jpg|jpeg|png|webp|gif)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF or image files (JPG, PNG, WebP, GIF) are allowed for certificates'), false);
  }
};

const uploadNptelCert = multer({
  storage: nptelStorage,
  fileFilter: nptelCertFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Helper to download an image from an external URL (Google Drive, direct link) and save locally to GoDaddy
async function downloadExternalImage(imageUrl) {
  let url = imageUrl;
  if (!url) throw new Error('URL is required');

  if (url.includes('drive.google.com/drive/folders/')) {
    throw new Error('That is a Google Drive folder link. Please share and copy the specific image file link.');
  }

  const match1 = url.match(/drive\.google\.com\/file\/d\/([^/?\s]+)/);
  const match2 = url.match(/drive\.google\.com\/open\?id=([^&\s]+)/);
  const match3 = url.match(/drive\.google\.com\/uc\?.*id=([^&\s]+)/);
  const match4 = url.match(/drive\.google\.com\/thumbnail\?id=([^&\s]+)/);
  const fileId = (match1 && match1[1]) || (match2 && match2[1]) || (match3 && match3[1]) || (match4 && match4[1]);
  if (fileId) {
    url = `https://drive.google.com/uc?export=download&id=${fileId}`;
  }

  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const contentType = response.headers.get('content-type') || '';
  let ext = '.jpg';
  if (contentType.includes('png')) ext = '.png';
  else if (contentType.includes('webp')) ext = '.webp';
  else if (contentType.includes('gif')) ext = '.gif';
  else if (contentType.includes('svg')) ext = '.svg';
  else if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = '.jpg';

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const filename = `img_${Date.now()}${ext}`;
  const filePath = path.join(imagesDir, filename);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/images/${filename}`;
}

module.exports = {
  uploadBrochure,
  uploadImage,
  uploadBook,
  uploadNptelCert,
  downloadExternalImage,
  imagesDir,
  booksDir,
  brochuresDir,
  nptelDir,
};

