import mongoose from "mongoose"
import { Comment } from "../models/comment.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"
import { log } from "console"

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const { page = 1, limit = 10 } = req.query

    const findComments = Comment.aggregate(
        [
            {
                $match: {
                    video: new mongoose.Types.ObjectId(videoId)
                }
            },
            {
                $sort: {
                    createdAt: -1,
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
                $unwind: "$owner",
            },
            {
                $project: {
                    content: 1,
                    createdAt: 1,
                    "owner.username": 1,
                }
            }
        ]
    )


    const paginateComments = await Comment.aggregatePaginate(
        findComments,
        {
            page: page,
            limit: limit
        }
    )
    return res
        .status(200)
        .json(new ApiResponse(200, paginateComments, "Comments fetched successfully"))


})

const addComment = asyncHandler(async (req, res) => {
    const message = req.body.content

    if (!message || message.trim() == "") {
        throw new ApiError(400, "Comment can't be empty")
    }

    const comment = await Comment.create({
        content: message,
        owner: req.user._id,
        video: req.params.videoId
    })

    const postedComment = await Comment.findById(comment._id)

    if (!postedComment) {
        throw new ApiError(500, "Something went wrong while posting the comment")
    }

    return res
        .status(201)
        .json(200, postedComment, "Comment Posted Successfully")

})

const updateComment = asyncHandler(async (req, res) => {

    if (!req.params.commentId) {
        throw new ApiError(400, "Comment ID is required")
    }

    const getComment = await Comment.findById(req.params.commentId)
    if (!getComment) {
        throw new ApiError(404, "Comment does not exist ")
    }
    
    if (req.user._id.equals(getComment.owner)) {
        const updatedComment = await Comment.findByIdAndUpdate(
            req.params.commentId,
            {
                $set: {
                    content: req.body.content
                }
            },
            {
                new: true
            }
        );
        return res
            .status(200)
            .json(new ApiResponse(201, updateComment, "Comment updated Successfully"))
    }
    else {
        throw new ApiError(400, "Unauthorized to make changes")
    }
})

const deleteComment = asyncHandler(async (req, res) => {

    if (!req.params.commentId) {
        throw new ApiError(400, "Comment ID is required ")
    }

    const getComment = await Comment.findById(req.params.commentId);

    if (!getComment) {
        throw new ApiError(404, "Comment not found ")
    }

    if (getComment.owner.equals(req.user._id)) {
        await getComment.deleteOne();
    }
    else {
        throw new ApiError(403, "Unauthorized to delete comment")
    }


    res
        .status(200)
        .json(new ApiResponse(200, getComment, "Comment Deleted Successfully"))
})

export {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
}
