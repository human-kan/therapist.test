import multer from 'multer'

// Use memory storage to hold file in buffer before uploading to Supabase
const storage = multer.memoryStorage()

// File filter to restrict types
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true)
    } else if (
        file.mimetype.startsWith('video/') ||
        file.mimetype.startsWith('image/')
    ) {
        cb(null, true)
    } else {
        cb(new Error('Invalid file type. Only PDF and Video (MP4/WebM) are allowed.'), false)
    }
}

// Limit size to 500MB (Supabase might have its own limits, but this protects the backend)
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500 MB
    }
})

export default upload
