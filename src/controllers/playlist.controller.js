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

    return res
        .status(200)
        .json(new ApiResponse(201, makePlaylist, "Playlist created Successfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params

    const findUser = await User.findById(userId);
    if (!findUser) {
        throw new ApiError(400, "Unable to find user")
    }

    const getPlaylist = await Playlist.find({ owner: userId });

    return res
        .status(200)
        .json(new ApiResponse(201, getPlaylist, "Playlists fetched Successfully"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params

    const findPlaylist = await Playlist.findById(playlistId)

    if (!findPlaylist) {
        throw new ApiError(400, "Cannot find Playlist ")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, findPlaylist, "Playlist fetched Successfully"))
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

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

    return res
        .status(200)
        .json(new ApiResponse(200, updatePlaylist, "Video Added Successfully"))
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params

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

        return res
            .status(200)
            .json(new ApiResponse(200, updatedPlaylist, "Video Removed Successfully"))

    }
    else {
        throw new ApiError(500, "Unable to find video in playlist")
    }

})

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params

    const findPlaylist = await Playlist.findById(playlistId);

    if (!findPlaylist) {
        throw new ApiError(400, "Unable to find Playlist")
    }

    if (!req.user._id.equals(findPlaylist.owner)) {
        throw new ApiError(400, "Unauthorized")
    }

    await Playlist.deleteOne({ _id: playlistId })

    return res
        .status(200)
        .json(new ApiResponse(200, findPlaylist, "Playlist Deleted Successfully"))
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params
    const { name, description } = req.body

    if (!name || !description) {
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

    return res
        .status(200)
        .json(new ApiResponse(200, updatedPlaylist, "Playlist Updated Successfully"))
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
