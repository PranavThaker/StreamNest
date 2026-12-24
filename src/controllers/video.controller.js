import mongoose, { isValidObjectId } from "mongoose"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"
import { Comment } from "../models/comment.model.js"
import { Like } from "../models/like.model.js"
import { Playlist } from "../models/playlist.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { deleteOnCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js"


const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body

    if (!title?.trim() || !description?.trim()) {
        throw new ApiError(400, "Title and description are required")
    }

    const videoLocalPath = req.files?.videoFile?.[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path

    if (!videoLocalPath || !thumbnailLocalPath) {
        throw new ApiError(400, "All file is required")
    }

    const videoUpload = await uploadOnCloudinary(videoLocalPath)
    const thumbnailUpload = await uploadOnCloudinary(thumbnailLocalPath)

    if (!videoUpload || !thumbnailUpload) {
        throw new ApiError(400, "All file is required")
    }

    const video = await Video.create({
        videoFile: {
            url: videoUpload.url,
            public_id: videoUpload.public_id
        },
        thumbnail: {
            url: thumbnailUpload.url,
            public_id: thumbnailUpload.public_id
        },
        title,
        description,
        duration: videoUpload.duration,
        owner: req.user._id
    })

    const videoResult = await Video.findById(video._id)

    if (!videoResult) {
        throw new ApiError(500, "Error while uploading video for user")
    }
    console.log("Final Step")
    return res
        .status(201)
        .json(new ApiResponse(200, videoResult, "Video Successfully Uploaded"))

})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if (!videoId) {
        throw new ApiError(400, "Video Id is required")
    }

    const updatingUser = req.user._id;
    const prevImage = await Video.findById(videoId)
    if (!prevImage) {
        throw new ApiError(400, "Error in fetching old thumbnail ")
    }

    if (!prevImage.owner.equals(updatingUser)) {
        throw new ApiError(400, "Unauthorized to make changes")
    }


    const { title, description } = req.body
    const updates = {}
    if (title?.trim()) updates.title = title
    if (description?.trim()) updates.description = description

    if (req.file?.path) {
        const thumbnail = await uploadOnCloudinary(req.file.path)
        if (!thumbnail) throw new ApiError(500, "Error while uploading thumbnail")
        updates.thumbnail = { url: thumbnail.url, public_id: thumbnail.public_id }
    }

    if (Object.keys(updates).length === 0) throw new ApiError(400, "Nothing to update")

    const video = await Video.findByIdAndUpdate(videoId, { $set: updates }, { returnDocument: "after" })

    if (updates.thumbnail) await deleteOnCloudinary(prevImage.thumbnail.public_id)

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Details updated Successfully"))

})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!videoId) {
        throw new ApiError(400, "Video ID is required")
    }

    const video = await Video.findById(videoId)

    if (!video || (!video.isPublished && !req.user._id.equals(video.owner))) {
        throw new ApiError(404, "Video not found")
    }

    const getVideo = await Video.findByIdAndUpdate(videoId, {
        $inc: {
            views: 1,
        }
    }, { returnDocument: "after", timestamps: false }).populate("owner", "username fullname avatar");



    if (!getVideo) {
        throw new ApiError(400, "Invalid Video ID")
    }
    await User.updateOne({ _id: req.user._id }, { $pull: { watchHistory: video._id } })
    await User.updateOne(
        { _id: req.user._id },
        { $push: { watchHistory: { $each: [video._id], $position: 0, $slice: 200 } } }
    )

    const [likesCount, myLike] = await Promise.all([
        Like.countDocuments({ video: video._id }),
        Like.exists({ video: video._id, likedBy: req.user._id })
    ])

    return res
        .status(200)
        .json(new ApiResponse(200, { ...getVideo.toObject(), likesCount, isLiked: Boolean(myLike) }, "Video fetched Successfully"))

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!videoId) {
        throw new ApiError(400, "Video ID is required")
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(400, "Invalid Video ID")
    }

    const userID = req.user?._id
    if (!userID.equals(video.owner)) {
        throw new ApiError(400, "Unauthorized to delete")
    }

    console.log(video.videoFile.public_id)
    console.log(video.thumbnail.public_id)
    const deleteVideoCloudinary = await deleteOnCloudinary(video.videoFile.public_id, "video")
    const deletePhotoCloudinary = await deleteOnCloudinary(video.thumbnail.public_id)

    if (!deleteVideoCloudinary || !deletePhotoCloudinary) {
        throw new ApiError(400, "Error deleting files from cloudinary")
    }
    await video.deleteOne();

    const commentIds = await Comment.find({ video: videoId }).distinct("_id")
    await Like.deleteMany({ $or: [{ video: videoId }, { comment: { $in: commentIds } }] })
    await Comment.deleteMany({ video: videoId })
    await Playlist.updateMany({ videos: videoId }, { $pull: { videos: videoId } })
    await User.updateMany({ watchHistory: videoId }, { $pull: { watchHistory: videoId } })

    return res
        .status(200)
        .json(new ApiResponse(201, video, "Video Deleted Successfully"))

})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!videoId) {
        throw new ApiError(400, "Video ID is required");
    }

    const getVideo = await Video.findById(videoId);

    if (!getVideo) {
        throw new ApiError(400, "Video not found ")
    }

    if (!req.user._id.equals(getVideo.owner)) {
        throw new ApiError(400, "Unauthorized to make changes")
    }

    console.log(getVideo)
    const updatedVideoStatus = await Video.findByIdAndUpdate(videoId, {
        $set: {
            isPublished: !getVideo.isPublished
        }
    }, { new: true })

    if (!updatedVideoStatus) {
        throw new ApiError(400, "Error while updating the status")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, updatedVideoStatus, "Publish Status Changed Successfully"))

})


const getAllVideos = asyncHandler(async (req, res) => {

    const videos = await Video.find({ isPublished: true }).populate("owner", "username fullname avatar").sort({ createdAt: -1 })

    if (videos.length == 0) {
        return res
            .status(200)
            .json(new ApiResponse(200, videos, "No Videos to display"))
    }
    return res
        .status(200)
        .json(new ApiResponse(201, videos, "Videos fetched Successfully"))

})


export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}
