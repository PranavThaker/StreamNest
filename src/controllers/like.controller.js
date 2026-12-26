import mongoose from "mongoose"
import { Like } from "../models/like.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"
import { Comment } from "../models/comment.model.js"
import { Tweet } from "../models/tweet.model.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    const findVideo = await Video.findById(videoId);

    if (!findVideo) throw new ApiError(400, "Unable to find Video")

    const findEntry = await Like.findOne({ likedBy: req.user._id, video: videoId });
    if (!findEntry) {
        const addLikeToVideo = await Like.create({
            video: videoId,
            likedBy: req.user._id
        })

        return res
            .status(200)
            .json(new ApiResponse(201, addLikeToVideo, "Like Toggled Successfully"))
    }
    else {
        const removeLikeFromVideo = await Like.deleteOne({
            video: videoId,
            likedBy: req.user._id
        })
        return res
            .status(200)
            .json(new ApiResponse(201, removeLikeFromVideo, "Like Toggled Successfully"))
    }

})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params

    const findComment = await Comment.findById(commentId);

    if (!findComment) throw new ApiError(400, "Unable to find Comment")

    const findEntry = await Like.findOne({ likedBy: req.user._id, comment: commentId });
    if (!findEntry) {
        const addLikeToComment = await Like.create({
            comment: commentId,
            likedBy: req.user._id
        })

        return res
            .status(200)
            .json(new ApiResponse(201, addLikeToComment, "Like Toggled Successfully"))
    }
    else {
        const removeLikeFromComment = await Like.deleteOne({
            comment: commentId,
            likedBy: req.user._id
        })
        return res
            .status(200)
            .json(new ApiResponse(201, removeLikeFromComment, "Like Toggled Successfully"))
    }

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params

    const findTweet = await Tweet.findById(tweetId);

    if (!findTweet) throw new ApiError(400, "Unable to find Tweet")

    const findEntry = await Like.findOne({ likedBy: req.user._id, tweet: tweetId });
    if (!findEntry) {
        const addLikeToTweet = await Like.create({
            tweet: tweetId,
            likedBy: req.user._id
        })

        return res
            .status(200)
            .json(new ApiResponse(201, addLikeToTweet, "Like Toggled Successfully"))
    }
    else {
        const removeLikeFromTweet = await Like.deleteOne({
            tweet: tweetId,
            likedBy: req.user._id
        })
        return res
            .status(200)
            .json(new ApiResponse(201, removeLikeFromTweet, "Like Toggled Successfully"))
    }
}
)

const getLikedVideos = asyncHandler(async (req, res) => {

    const findLikedVideos = await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(req.user._id),
                video: { $ne: null }
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video"
            }
        },
        {
            $unwind: "$video"
        },
        {
            $replaceRoot: {
                newRoot: "$video"
            }
        }
    ])

    return res
        .status(200)
        .json(new ApiResponse(201, findLikedVideos, findLikedVideos.length ? "Liked Videos Fetched" : "No Videos Liked"))
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}
