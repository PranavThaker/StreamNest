// Every request to the backend goes through this file.
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1"

export class ApiError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status // 0 means the server could not be reached
    }
}

// The auth provider sets this, so an expired session sends people to the login page.
let onSessionEnd = () => { }
export const setSessionEndHandler = (handler) => { onSessionEnd = handler }

async function send(path, { method = "GET", body } = {}) {
    const isForm = body instanceof FormData
    let response
    try {
        response = await fetch(BASE + path, {
            method,
            credentials: "include", // sends the httpOnly login cookies
            headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
            body: isForm ? body : body && JSON.stringify(body),
        })
    } catch {
        throw new ApiError(0, "We can't reach the server. Check that it is running.")
    }
    const json = await response.json().catch(() => null)
    if (!response.ok) throw new ApiError(response.status, json?.message ?? "Something went wrong")
    return json?.data
}

// The refresh token changes every time it is used, so requests that fail together
// must share one refresh instead of each starting their own.
let refreshing = null
const refresh = () => {
    refreshing ??= send("/users/refresh-token", { method: "POST" }).finally(() => { refreshing = null })
    return refreshing
}

async function request(path, options) {
    try {
        return await send(path, options)
    } catch (error) {
        if (error.status !== 401) throw error
    }
    try {
        await refresh()
    } catch (error) {
        // Another tab may have refreshed first. Its new cookies still work, so only a 401 below ends the session.
        if (error.status !== 401) throw error
    }
    try {
        return await send(path, options)
    } catch (error) {
        if (error.status === 401) onSessionEnd()
        throw error
    }
}

const post = (path, body) => request(path, { method: "POST", body })
const patch = (path, body) => request(path, { method: "PATCH", body })
const remove = (path) => request(path, { method: "DELETE" })

const toForm = (fields) => {
    const form = new FormData()
    for (const [name, value] of Object.entries(fields)) if (value) form.append(name, value)
    return form
}

export const api = {
    // Account. Login and register skip the refresh step: a 401 there means a wrong password.
    register: (fields) => send("/users/register", { method: "POST", body: toForm(fields) }),
    login: (body) => send("/users/login", { method: "POST", body }),
    logout: () => post("/users/logout"),
    me: () => request("/users/current-user"),
    updateAccount: (body) => patch("/users/update-account", body),
    changePassword: (body) => post("/users/change-password", body),
    updateAvatar: (avatar) => patch("/users/avatar", toForm({ avatar })),
    updateCover: (coverImage) => patch("/users/cover-image", toForm({ coverImage })),
    channel: (username) => request(`/users/c/${encodeURIComponent(username)}`),
    history: () => request("/users/history"),

    // Videos. Asking for one video also counts a view and adds it to the watch history.
    videos: () => request("/videos"),
    video: (id) => request(`/videos/${id}`),
    updateVideo: (id, fields) => patch(`/videos/${id}`, toForm(fields)),
    deleteVideo: (id) => remove(`/videos/${id}`),
    togglePublish: (id) => patch(`/videos/toggle/publish/${id}`),

    // Comments
    comments: (videoId, limit) => request(`/comments/${videoId}?page=1&limit=${limit}`),
    addComment: (videoId, content) => post(`/comments/${videoId}`, { content }),
    updateComment: (id, content) => patch(`/comments/c/${id}`, { content }),
    deleteComment: (id) => remove(`/comments/c/${id}`),

    // Tweets
    tweets: (userId) => request(`/tweets/user/${userId}`),
    latestTweets: () => request("/tweets/latest"),
    addTweet: (content) => post("/tweets", { content }),
    updateTweet: (id, content) => patch(`/tweets/${id}`, { content }),
    deleteTweet: (id) => remove(`/tweets/${id}`),

    // Likes: each call flips the like on or off
    likedVideos: () => request("/likes/videos"),
    toggleVideoLike: (id) => post(`/likes/toggle/v/${id}`),
    toggleCommentLike: (id) => post(`/likes/toggle/c/${id}`),
    toggleTweetLike: (id) => post(`/likes/toggle/t/${id}`),

    // Subscriptions
    toggleSubscription: (channelId) => post(`/subscriptions/c/${channelId}`),
    subscriptions: async (userId) => (await request(`/subscriptions/c/${userId}`)).subscribedChannels,
    subscribers: async (channelId) => (await request(`/subscriptions/u/${channelId}`)).findChannel,

    // Playlists
    playlists: (userId) => request(`/playlist/user/${userId}`),
    playlist: (id) => request(`/playlist/${id}`),
    createPlaylist: (body) => post("/playlist", body),
    updatePlaylist: (id, body) => patch(`/playlist/${id}`, body),
    deletePlaylist: (id) => remove(`/playlist/${id}`),
    addToPlaylist: (videoId, id) => patch(`/playlist/add/${videoId}/${id}`),
    removeFromPlaylist: (videoId, id) => patch(`/playlist/remove/${videoId}/${id}`),

    // Dashboard
    stats: () => request("/dashboard/stats"),
    myVideos: () => request("/dashboard/videos"),
}

// fetch can't report upload progress, so publishing a video uses XMLHttpRequest.
// Returns { done, cancel }: a promise for the new video, and a way to stop.
export function publishVideo(fields, onProgress) {
    const xhr = new XMLHttpRequest()
    let cancelled = false

    const done = (async () => {
        await api.me() // refreshes an expired login before a long upload starts
        if (cancelled) throw new ApiError(-1, "Upload cancelled")

        return new Promise((resolve, reject) => {
            xhr.open("POST", `${BASE}/videos`)
            xhr.withCredentials = true
            xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
            xhr.onload = () => {
                let json = null
                try { json = JSON.parse(xhr.responseText) } catch { /* not JSON: use the message below */ }
                if (xhr.status >= 200 && xhr.status < 300) resolve(json?.data)
                else reject(new ApiError(xhr.status, json?.message ?? "The upload didn't work"))
            }
            xhr.onerror = () => reject(new ApiError(0, "We lost the connection to the server. Try again."))
            xhr.onabort = () => reject(new ApiError(-1, "Upload cancelled"))
            xhr.send(toForm(fields))
        })
    })()

    return { done, cancel: () => { cancelled = true; xhr.abort() } }
}
