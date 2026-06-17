import mongoose, { isValidObjectId } from "mongoose"
import { Like } from "../models/like.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"
import { Comment } from "../models/comment.model.js"
import { Tweet } from "../models/tweet.model.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!videoId) {
        throw new ApiError(400, "Video ID is required")
    }

    const findVideo = await Video.findById(videoId);

    if (!findVideo) throw new ApiError(400, "Unable to find Video")

    const findEntry = await Like.findOne({ likedBy: req.user._id, video: videoId });
    if (!findEntry) {
        const addLikeToVideo = await Like.create({
            video: videoId,
            likedBy: req.user._id
        })

        if (!addLikeToVideo) throw new ApiError(500, "Error while liking video")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, addLikeToVideo, "Like Toggled Successfully"))
        }
    }
    else {
        const removeLikeFromVideo = await Like.deleteOne({
            video: videoId,
            likedBy: req.user._id
        })
        if (!removeLikeFromVideo.deletedCount === 0) throw new ApiError(500, "Error while unliking Video")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, removeLikeFromVideo, "Like Toggled Successfully"))
        }
    }

    //TODO: toggle like on video
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params


    if (!commentId) {
        throw new ApiError(400, "Comment ID is required")
    }

    const findComment = await Comment.findById(commentId);

    if (!findComment) throw new ApiError(400, "Unable to find Comment")

    const findEntry = await Like.findOne({ likedBy: req.user._id, comment: commentId });
    if (!findEntry) {
        const addLikeToComment = await Like.create({
            comment: commentId,
            likedBy: req.user._id
        })

        if (!addLikeToComment) throw new ApiError(500, "Error occured in performing Like Operation on Comment")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, addLikeToComment, "Like Toggled Successfully"))
        }
    }
    else {
        const removeLikeFromComment = await Like.deleteOne({
            comment: commentId,
            likedBy: req.user._id
        })
        if (!removeLikeFromComment.deletedCount === 0) throw new ApiError(500, "Error occured in performing Like Operation on Comment")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, removeLikeFromComment, "Like Toggled Successfully"))
        }
    }


    //TODO: toggle like on comment

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params


    if (!tweetId) {
        throw new ApiError(400, "Video ID is required")
    }

    const findTweet = await Tweet.findById(tweetId);

    if (!findTweet) throw new ApiError(400, "Unable to find Tweet")

    const findEntry = await Like.findOne({ likedBy: req.user._id, tweet: tweetId });
    if (!findEntry) {
        const addLikeToTweet = await Like.create({
            tweet: tweetId,
            likedBy: req.user._id
        })

        if (!addLikeToTweet) throw new ApiError(500, "Error while liking Tweet")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, addLikeToTweet, "Like Toggled Successfully"))
        }
    }
    else {
        const removeLikeFromTweet = await Like.deleteOne({
            tweet: tweetId,
            likedBy: req.user._id
        })
        if (!removeLikeFromTweet.deletedCount === 0) throw new ApiError(500, "Error while unliking Tweet")
        else {
            return res
                .status(200)
                .json(new ApiResponse(201, removeLikeFromTweet, "Like Toggled Successfully"))
        }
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

    if (findLikedVideos.length === 0) {
        return res
            .status(200)
            .json(new ApiResponse(201, [], "No Videos Liked"))
    }
    else {
        return res
            .status(200)
            .json(new ApiResponse(201, findLikedVideos, "Liked Videos Fetched"))
    }

    //TODO: get all liked videos
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}