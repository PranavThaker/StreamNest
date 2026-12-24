import multer from "multer";
import os from "os"
import path from "path"
import { randomUUID } from "crypto"
import { ApiError } from "../utils/ApiError.js"

const storage = multer.diskStorage({
    destination: (req, file, cb) =>
        cb(null, os.tmpdir()),
    filename: (req, file, cb) =>
        cb(null, `${randomUUID()}${path.extname(file.originalname)}`),
})

const fileFilter = (req, file, cb) => {
    const allowed = file.fieldname === "videoFile" ? "video/" : "image/"
    if (file.mimetype.startsWith(allowed)) return cb(null, true)
    cb(new ApiError(400, `${file.fieldname} has the wrong file type`))
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 100 * 1024 * 1024 } })

