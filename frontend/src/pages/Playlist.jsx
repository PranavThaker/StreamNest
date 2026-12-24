import { useState } from "react"
import { useNavigate, useParams } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import ConfirmDialog from "../components/ConfirmDialog"
import { Fan } from "../components/PlaylistTile"
import { EmptyState, ErrorState, RowsLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { VideoRow } from "../components/VideoTile"
import { pickVideos, plural } from "../format"
import { useLoad, useTitle } from "../hooks"
import { PlaylistForm } from "./Playlists"

export default function Playlist() {
    const { playlistId } = useParams()
    const { user } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()
    const [editing, setEditing] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [busy, setBusy] = useState(null)
    const { data, error, loading, reload, setData } = useLoad(async () => {
        const [playlist, videos] = await Promise.all([api.playlist(playlistId), api.videos()])
        return { playlist, videos: pickVideos(playlist.videos, videos) }
    }, [playlistId])
    useTitle(data?.playlist.name ?? "Playlist")

    if (loading) return <RowsLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />

    const { playlist, videos } = data
    const mine = playlist.owner === user._id

    const save = async (body) => {
        const updated = await api.updatePlaylist(playlistId, body)
        setData((d) => ({ ...d, playlist: updated }))
        setEditing(false)
        toast.show("Playlist saved")
    }
    const remove = async (video) => {
        setBusy(video._id)
        try {
            await api.removeFromPlaylist(video._id, playlistId)
            setData((d) => ({ ...d, videos: d.videos.filter((v) => v._id !== video._id) }))
        } catch (err) { toast.error(err) } finally { setBusy(null) }
    }

    return (
        <div className="columns columns-top">
            <section className="tile big-pad on-colour tint-pink">
                <Fan videos={videos} />
                {editing
                    ? <PlaylistForm playlist={playlist} action="Save playlist" onSubmit={save} onCancel={() => setEditing(false)} />
                    : <>
                        <h1>{playlist.name}</h1>
                        <p className="lead">{playlist.description}</p>
                        <strong>{plural(videos.length, "video")}{mine && " by you"}</strong>
                        <div className="row">
                            {videos.length > 0 && <Button to={`/watch/${videos[0]._id}`}>Play first video</Button>}
                            {mine && <Button kind="white" onClick={() => setEditing(true)}>Edit</Button>}
                            {mine && <Button kind="clear" onClick={() => setDeleting(true)}>Delete</Button>}
                        </div>
                    </>}
            </section>
            <div className="major">
                {videos.length
                    ? <ul className="stack stack-tight">
                        {videos.map((video) => (
                            <VideoRow key={video._id} video={video}>
                                {mine && <Button kind="soft" busy={busy === video._id} aria-label={`Remove ${video.title}`} onClick={() => remove(video)}>Remove</Button>}
                            </VideoRow>
                        ))}
                    </ul>
                    : <EmptyState icon="list" title="Nothing in here yet" action={mine && <Button to="/">Find videos</Button>}>
                        {mine ? "Open a video and press Save to add it." : "Check back later."}
                    </EmptyState>}
            </div>
            {deleting && (
                <ConfirmDialog title="Delete this playlist?" text="The videos stay on the site. Only the list goes." action="Delete playlist"
                    onClose={() => setDeleting(false)}
                    onConfirm={async () => { await api.deletePlaylist(playlistId); toast.show("Playlist deleted"); navigate("/playlists", { replace: true }) }} />
            )}
        </div>
    )
}
