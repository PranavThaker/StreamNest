import mongoose, { isValidObjectId } from "mongoose"
import { Tweet } from "../models/tweet.model.js"
import { Subscription } from "../models/subscription.model.js"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// Adds the owner, the number of likes, and whether this user liked it
const tweetDetails = (userId) => [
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
            as: "likes"
        }
    },
    {
        $addFields: {
            likesCount: { $size: "$likes" },
            isLiked: { $in: [userId, "$likes.likedBy"] }
        }
    },
    {
        $project: {
            "owner.username": 1,
            "owner.fullname": 1,
            "owner.avatar": 1,
            content: 1,
            createdAt: 1,
            isLiked: 1,
            likesCount: 1
        }
    }
]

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
        ...tweetDetails(req.user._id)
    ])

    console.log(publishedTweet)

    return res
        .status(200)
        .json(new ApiResponse(201, publishedTweet, "Tweets fetched Successfully"))
    // TODO: get user tweets
})

// The newest tweets from channels you subscribed to.
// If you follow nobody, or they haven't tweeted, the newest from everyone else.
const getLatestTweets = asyncHandler(async (req, res) => {
    const latest = (filter) => Tweet.aggregate([
        { $match: filter },
        { $sort: { createdAt: -1 } },
        { $limit: 5 },
        ...tweetDetails(req.user._id)
    ])

    const channels = await Subscription.find({ subscriber: req.user._id }).distinct("channel")

    let tweets = await latest({ owner: { $in: channels } })
    if (tweets.length === 0) {
        tweets = await latest({ owner: { $ne: req.user._id } })
    }

    return res
        .status(200)
        .json(new ApiResponse(200, tweets, "Latest tweets fetched Successfully"))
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
    getLatestTweets,
    updateTweet,
    deleteTweet
}
