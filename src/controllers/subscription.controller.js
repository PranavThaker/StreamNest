import mongoose, { isValidObjectId } from "mongoose"
import { User } from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"


const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params

    if (!channelId) {
        throw new ApiError(400, "Channel ID is required")
    }

    const findChannel = await User.findById(channelId);

    if (!findChannel) {
        throw new ApiError(400, "Invalid Channel ID")
    }

    const isSubscriber = await Subscription.findOne({
        subscriber: req.user._id,
        channel: channelId
    })

    if (!isSubscriber) {
        const subscribeToChannel = await Subscription.create({
            subscriber: req.user._id,
            channel: channelId
        })

        if (!subscribeToChannel) {
            throw new ApiError(500, "Error while Subscribing ")
        }
        res
            .status(201)
            .json(new ApiResponse(200, subscribeToChannel, "Subscribed to Channel"))
    }
    else {
        const unsubscribeChannel = await Subscription.deleteOne({
            subscriber: req.user._id,
            channel: channelId
        })
        res
            .status(200)
            .json(new ApiResponse(201, unsubscribeChannel, "Channel Unsubscribed Successfully"))
    }

})

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const channelId = req.params.subscriberId

    if (!channelId) {
        throw new ApiError(400, "Channel ID is required")
    }

    const findChannel = await Subscription.aggregate(
        [
            {
                $match:
                {
                    channel: new mongoose.Types.ObjectId(channelId),
                }
            }, {
                $lookup:
                {
                    from: "users",
                    localField: "subscriber",
                    foreignField: "_id",
                    as: "subscribers"
                }
            }, {
                $unwind: "$subscribers"
            }, {
                $project: {
                    _id: 0,
                    fullname: "$subscribers.fullname",
                    username: "$subscribers.username",
                    email: "$subscribers.email"
                }
            }
        ]
    )

    if (findChannel.length === 0) {
        throw new ApiError("Invalid Channel ID")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, { totalSubscribers: findChannel.length, findChannel }, "Subscribers Fetched Successfully"))

})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const subscriberId = req.params.channelId

    if (!subscriberId) {
        throw new ApiError(400, "Channel ID is required")
    }

    const findChannels = await Subscription.aggregate([
        {
            $match: {
                subscriber: new mongoose.Types.ObjectId(subscriberId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "channels"
            }
        },
        {
            $unwind: "$channels"
        },
        {
            $project: {
                _id: 0,
                username: "$channels.username",
                fullname: "$channels.fullname",
                email: "$channels.email"
            }
        }
    ])

    const getUsername = await User.findById(subscriberId).select("username fullname")

    if (findChannels.length === 0) {
        throw new ApiError(400, "No Channels Subscribed")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, {
            user: getUsername,
            subscribedCount: findChannels.length,
            subscribedChannels: findChannels,
        }, "Channels fetched successfully"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}