import mongoose, { isValidObjectId } from "mongoose"
import { Playlist } from "../models/playlist.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"
import { Video } from "../models/video.model.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body

    if (!name || !description) {
        throw new ApiError(400, "All Fields are required")
    }

    const makePlaylist = await Playlist.create({
        name,
        description,
        owner: req.user._id
    })

    if (!makePlaylist) {
        throw new ApiError(400, "Error while making Playlist")
    }

    return res
        .status(200)
        .json(new ApiResponse(201, makePlaylist, "Playlist created Successfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId) {
        throw new ApiError(400, "User ID is required")
    }

    const findUser = await User.findById(userId);
    if (!findUser) {
        throw new ApiError(400, "Unable to find user")
    }

    const getPlaylist = await Playlist.find({ owner: userId });

    if (!getPlaylist) {
        return res
            .status(200)
            .json(new ApiResponse(201, [], "No playlist created"))
    }
    else {
        return res
            .status(200)
            .json(new ApiResponse(201, getPlaylist, "Playlists fetched Successfully"))
    }
    //TODO: get user playlists
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params

    if (!playlistId) {
        throw new ApiError(400, "Playlist ID is required")
    }

    const findPlaylist = await Playlist.findById(playlistId)

    if (!findPlaylist) {
        throw new ApiError(400, "Cannot find Playlist ")
    }
    else {
        return res
            .status(200)
            .json(new ApiResponse(200, findPlaylist, "Playlist fetched Successfully"))
    }
    //TODO: get playlist by id
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

    if (!playlistId || !videoId) {
        throw new ApiError(400, "All fields are required")
    }

    const findVideo = await Video.findById(videoId);

    if (!findVideo) {
        throw new ApiError(400, "Unable To Find Video")
    }

    const findPlaylist = await Playlist.findById(playlistId)

    if (!findPlaylist) {
        throw new ApiError(400, "Unable to find Playlist")
    }

    if (!req.user._id.equals(findPlaylist.owner)) {
        throw new ApiError(403, "You can only change your own playlist")
    }




    if (findPlaylist.videos.some(id => id.equals(videoId))) {
        return res
            .status(200)
            .json(new ApiResponse(200, findPlaylist, "Video Already Exists"))
    }

    const updatePlaylist = await Playlist.findByIdAndUpdate(playlistId, {
        $addToSet: {
            videos: videoId
        }
    }, { new: true })

    if (!updatePlaylist) {
        throw new ApiError(500, "Error in adding video to playlist")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, updatePlaylist, "Video Added Successfully"))
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

    if (!playlistId || !videoId) {
        throw new ApiError(400, "All fields are required")
    }

    const findPlaylist = await Playlist.findById(playlistId)

    if (!findPlaylist) {
        throw new ApiError(400, "Unable to find Playlist")
    }

    if (!req.user._id.equals(findPlaylist.owner)) {
        throw new ApiError(403, "You can only change your own playlist")
    }

    if (findPlaylist.videos.some(id => id.equals(videoId))) {
        const updatedPlaylist = await Playlist.findByIdAndUpdate(playlistId, {
            $pull: {
                videos: videoId
            }
        }, { new: true })

        if (!updatedPlaylist) {
            throw new ApiError(500, "Error while removing video from playlist")
        }
        return res
            .status(200)
            .json(new ApiResponse(200, updatedPlaylist, "Video Removed Successfully"))

    }
    else {
        throw new ApiError(500, "Unable to find video in playlist")
    }
    // TODO: remove video from playlist

})

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params
    // TODO: delete playlist

    if (!playlistId) {
        throw new ApiError(400, "Playlist ID is required")
    }

    const findPlaylist = await Playlist.findById(playlistId);

    if (!findPlaylist) {
        throw new ApiError(400, "Unable to find Playlist")
    }

    if (!req.user._id.equals(findPlaylist.owner)) {
        throw new ApiError(400, "Unauthorized")
    }

    const deletePlaylist = await Playlist.deleteOne({ _id: playlistId })

    if (deletePlaylist) {
        return res
            .status(200)
            .json(new ApiResponse(200, findPlaylist, "Playlist Deleted Successfully"))
    }
    throw new ApiError(500, "Something went wrong while deleting playlist")
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params
    const { name, description } = req.body
    //TODO: update playlist

    if (!name || !description || !playlistId) {
        throw new ApiError(400, "All fields are required")
    }

    const findPlaylist = await Playlist.findById(playlistId);

    if (!findPlaylist) {
        throw new ApiError(400, "Unable to find Playlist")
    }

    if (!req.user._id.equals(findPlaylist.owner)) {
        throw new ApiError(500, "Unauthorized")
    }

    const updatedPlaylist = await Playlist.findByIdAndUpdate(playlistId, {
        $set: {
            description,
            name
        }
    }, { new: true })

    if (!updatedPlaylist) {
        throw new ApiError(500, "Something went wrong while updating playlist")
    }
    else {
        return res
            .status(200)
            .json(new ApiResponse(200, updatedPlaylist, "Playlist Updated Successfully"))
    }

})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}
