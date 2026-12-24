import { useState } from "react"
import { useNavigate, useParams } from "react-router"
import { api, ApiError } from "../api"
import { Button } from "../components/Button"
import ConfirmDialog from "../components/ConfirmDialog"
import Field, { Switch } from "../components/Field"
import { PickButton } from "../components/FilePicker"
import { ErrorState, RowsLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { duration } from "../format"
import { useLoad, usePreview, useTitle } from "../hooks"

function EditForm({ video }) {
    const navigate = useNavigate()
    const toast = useToast()
    const [title, setTitle] = useState(video.title)
    const [description, setDescription] = useState(video.description)
    const [thumbnail, setThumbnail] = useState(null)
    const [isPublished, setIsPublished] = useState(video.isPublished)
    const [busy, setBusy] = useState(false)
    const [switching, setSwitching] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const preview = usePreview(thumbnail)

    const save = async (e) => {
        e.preventDefault()
        if (!title.trim() || !description.trim()) return toast.error(new Error("Add a title and a description."))
        setBusy(true)
        try {
            await api.updateVideo(video._id, { title: title.trim(), description: description.trim(), thumbnail })
            toast.show("Changes saved")
            navigate("/dashboard")
        } catch (error) {
            toast.error(error)
            setBusy(false)
        }
    }
    const publish = async () => {
        setSwitching(true)
        try {
            setIsPublished((await api.togglePublish(video._id)).isPublished)
        } catch (error) { toast.error(error) } finally { setSwitching(false) }
    }

    return (
        <div className="columns columns-top">
            <form className="tile big-pad tint-white major" onSubmit={save} noValidate>
                <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <Field label="Description" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} />
                <div className="row">
                    <Button type="submit" big busy={busy}>{busy ? "Saving" : "Save changes"}</Button>
                    <Button kind="clear" big to="/dashboard">Cancel</Button>
                </div>
            </form>
            <div className="stack">
                <section className="tile tint-lilac" style={{ padding: 14 }}>
                    <span className="thumb"><img src={preview ?? video.thumbnail.url} alt="Thumbnail" /><span className="badge badge-time">{duration(video.duration)}</span></span>
                    <div className="row" style={{ padding: "0 8px 8px" }}>
                        <PickButton kind="white" disabled={busy} onPick={setThumbnail}>Change thumbnail</PickButton>
                        {thumbnail && <strong>Press Save changes to keep it.</strong>}
                    </div>
                </section>
                <section className="tile tint-white"><div className="row between">
                    <span><strong className="lead">Who can see it</strong><br /><span className="hint">{isPublished ? "Everyone on StreamNest" : "Only you"}</span></span>
                    <Switch label="Public" on={isPublished} busy={switching} onChange={publish} />
                </div></section>
                <section className="tile tint-white"><div className="row between">
                    <span><strong className="lead">Delete this video</strong><br /><span className="hint">Its comments and likes go too.</span></span>
                    <Button kind="danger" onClick={() => setDeleting(true)}>Delete</Button>
                </div></section>
            </div>
            {deleting && (
                <ConfirmDialog title="Delete this video?" text="Its comments and likes go with it. You can't undo this." action="Delete video" onClose={() => setDeleting(false)}
                    onConfirm={async () => { await api.deleteVideo(video._id); toast.show("Video deleted"); navigate("/dashboard", { replace: true }) }} />
            )}
        </div>
    )
}

export default function EditVideo() {
    useTitle("Edit video")
    const { videoId } = useParams()
    // Taken from your own list: opening a video the normal way would count as a view.
    const { data: video, error, loading, reload } = useLoad(async () => {
        const mine = (await api.myVideos()).find((v) => v._id === videoId)
        if (!mine) throw new ApiError(404, "Video not found")
        return mine
    }, [videoId])

    return (
        <>
            <h1 className="page-title">Edit video</h1>
            {loading && <RowsLoading />}
            {error && <ErrorState error={error} onRetry={reload} />}
            {video && <EditForm key={video._id} video={video} />}
        </>
    )
}
