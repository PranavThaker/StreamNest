import multer from "multer";
import fs from "fs"
import os from "os"
import path from "path"
import { randomUUID } from "crypto"
import { ApiError } from "../utils/ApiError.js"

const storage = multer.diskStorage({
    destination: (req, file, cb) =>
        cb(null, os.tmpdir()),
    filename: (req, file, cb) => {
        const name = `${randomUUID()}${path.extname(file.originalname)}`
        // Multer leaves the half-written file behind when an upload is cancelled
        req.once("aborted", () => fs.rm(path.join(os.tmpdir(), name), { force: true }, () => { }))
        cb(null, name)
    },
})

const fileFilter = (req, file, cb) => {
    const allowed = file.fieldname === "videoFile" ? "video/" : "image/"
    if (file.mimetype.startsWith(allowed)) return cb(null, true)
    cb(new ApiError(400, `${file.fieldname} has the wrong file type`))
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 100 * 1024 * 1024 } })

