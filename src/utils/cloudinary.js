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
        // File is uploaded successfully

        // console.log("File is Uploaded on Cloudinary");
        // console.log(response.url)
        // console.log("--------------------Response ---------------------------");

        // console.log(response);

        fs.unlinkSync(localFilePath);
        response.url = response.secure_url
        return response
    }
    catch (error) {
        // fs.unlinkSync(localFilePath); // Remove the locally saved temporary file as the upload operation got failed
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