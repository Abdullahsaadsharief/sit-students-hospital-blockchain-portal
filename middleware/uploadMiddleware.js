const path = require('path');
const multer = require('multer');

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

const ALLOWED_MIME_BY_EXT = {
    '.pdf': new Set(['application/pdf']),
    '.png': new Set(['image/png']),
    '.jpg': new Set(['image/jpeg', 'image/jpg']),
    '.jpeg': new Set(['image/jpeg', 'image/jpg']),
    '.webp': new Set(['image/webp']),
    '.txt': new Set(['text/plain'])
};

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: MAX_UPLOAD_BYTES,
        files: 1
    },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const mime = String(file.mimetype || '').toLowerCase();
        const allowedMimesForExt = ALLOWED_MIME_BY_EXT[ext];

        // Strict extension-to-MIME pairing check (magic bytes also verified in controller)
        if (allowedMimesForExt && allowedMimesForExt.has(mime)) {
            return cb(null, true);
        }

        const err = new Error('Unsupported file type. Only PDF, PNG, JPG, WEBP, and TXT files with matching MIME types are allowed.');
        err.statusCode = 415;
        return cb(err);
    }
});

/**
 * Wraps multer.single(fieldName) so upload errors return structured 413/415/400/500 JSON.
 */
function singleUpload(fieldName) {
    const mw = upload.single(fieldName);
    return (req, res, next) => {
        mw(req, res, (err) => {
            if (!err) return next();
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(413).json({
                        success: false,
                        message: 'Uploaded file exceeds the 25 MB maximum size limit.'
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: `Upload error: ${err.message}`
                });
            }
            const status = Number.isInteger(err.statusCode) ? err.statusCode : 500;
            return res.status(status).json({
                success: false,
                message: status === 500
                    ? 'Internal server error while processing uploaded file.'
                    : (err.message || 'Unsupported upload format.')
            });
        });
    };
}

upload.singleUpload = singleUpload;
module.exports = upload;
