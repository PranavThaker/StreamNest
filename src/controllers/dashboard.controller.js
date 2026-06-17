import mongoose from "mongoose"
import { Video } from "../models/video.model.js"
import { Subscription } from "../models/subscription.model.js"
import { Like } from "../models/like.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {

    const stats = await Video.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $group: {
                _id: null,
                totalVideos: { $sum: 1 },
                totalViews: { $sum: "$views" },
                videoIds: { $push: "$_id" }
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                pipeline: [
                    {
                        $match: {
                            channel: new mongoose.Types.ObjectId(req.user._id)
                        }
                    }
                ],
                as: "subscribers"
            }
        },
        {
            $lookup: {
                from: "likes",
                let: {
                    videoIds: "$videoIds"
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $in: ["$video", "$$videoIds"]
                            }
                        }
                    }
                ],
                as: "likes"
            }
        },
        {
            $project: {
                _id: 0,
                totalViews: 1,
                totalVideos: 1,
                totalSubscribers: {
                    $size: "$subscribers"
                },
                totalLikes: {
                    $size: "$likes"
                }
            }
        }
    ])

    return res
        .status(200)
        .json(new ApiResponse(200, stats[0], "Details Fetched Successfully"))

    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
})

const getChannelVideos = asyncHandler(async (req, res) => {

    const getVideos = await Video.find({ owner: req.user._id })

    return res
        .status(200)
        .json(new ApiResponse(200, getVideos, "Videos fetched Successfully"))

    // TODO: Get all the videos uploaded by the channel
})

export {
    getChannelStats,
    getChannelVideos
}