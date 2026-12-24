import mongoose, { isValidObjectId } from "mongoose"
import { Tweet } from "../models/tweet.model.js"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {

    const content = req.body.content

    if (!content) {
        throw new ApiError(400, "Tweet cannot be empty")
    }

    const publishTweet = await Tweet.create({
        content: content,
        owner: req.user._id,
    })

    if (!publishTweet) {
        throw new ApiError(400, "Error while publishing tweet")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, publishTweet, "Tweet published Successfully"))

})

const getUserTweets = asyncHandler(async (req, res) => {

    if (!req.params.userId) {
        throw new ApiError(400, "User Id is required")
    }

    const publishedTweet = await Tweet.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(req.params.userId)
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },
        {
            $unwind: "$owner"
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "tweet",
                pipeline: [{ $match: { likedBy: req.user._id } }],
                as: "myLike"
            }
        },
        {
            $addFields: { isLiked: { $gt: [{ $size: "$myLike" }, 0] } }
        },
        {
            $project: {
                "owner.username": 1,
                "owner.avatar": 1,
                content: 1,
                createdAt: 1,
                isLiked: 1
            }
        }
    ])

    console.log(publishedTweet)

    return res
        .status(200)
        .json(new ApiResponse(201, publishedTweet, "Tweets fetched Successfully"))
    // TODO: get user tweets
})

const updateTweet = asyncHandler(async (req, res) => {

    if (!req.params.tweetId) {
        throw new ApiError(400, "Tweet ID is required")
    }

    if (!req.body.content?.trim()) throw new ApiError(400, "Content can't be empty")

    const findTweet = await Tweet.findById(req.params.tweetId);

    if (!findTweet) {
        throw new ApiError(400, "Invalid Tweet ID")
    }

    if (!req.user._id.equals(findTweet.owner)) {
        throw new ApiError(400, "Unauthorized")
    }

    const updatedContent = req.body.content

    const updateTweet = await Tweet.findByIdAndUpdate(
        req.params.tweetId,
        { $set: { content: updatedContent } },
        { returnDocument: "after" }
    )

    return res
        .status(200)
        .json(new ApiResponse(200, updateTweet, "Tweet updated Successfully"))
})

const deleteTweet = asyncHandler(async (req, res) => {

    if (!req.params.tweetId) {
        throw new ApiError(400, "Tweet ID is required")
    }

    const findTweet = await Tweet.findById(req.params.tweetId);

    if (!findTweet) {
        throw new ApiError(400, "Invalid Tweet ID")
    }

    if (!req.user._id.equals(findTweet.owner)) {
        throw new ApiError(400, "Unauthorized")
    }

    const deleteTweet = await Tweet.deleteOne({ _id: req.params.tweetId });

    if (!deleteTweet) {
        throw new ApiError(400, "Unable to delete tweet")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, deleteTweet, "Tweet Deleted Successfully"))

    //TODO: delete tweet
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}
