import { v2 as cloudinary } from "cloudinary";
import fs from "fs"

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) {
            return null;
        }

        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })

        fs.unlinkSync(localFilePath);
        response.url = response.secure_url
        return response
    }
    catch (error) {
        console.log("Cloudinary upload failed:", error)
        fs.rmSync(localFilePath, { force: true })
        return null;
    }
}

const deleteOnCloudinary = async (imagePublicId, resourceType = "image") => {
    try {
        if (!imagePublicId) {
            return null;
        }

        const response = await cloudinary.uploader.destroy(imagePublicId, { resource_type: resourceType })

        return response
    } catch (error) {
        return null;
    }
}

export { uploadOnCloudinary, deleteOnCloudinary }
