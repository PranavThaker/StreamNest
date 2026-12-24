import { useState } from "react"
import { Link } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button, RoundButton } from "../components/Button"
import ConfirmDialog from "../components/ConfirmDialog"
import { Switch } from "../components/Field"
import { EmptyState, ErrorState, RowsLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { channelPath } from "../components/VideoTile"
import { count, duration, plural, timeAgo } from "../format"
import { useLoad, useMedia, useTitle } from "../hooks"

function Name({ video, note }) {
    return (
        <div className="video-cell">
            <img src={video.thumbnail.url} alt="" loading="lazy" />
            <span><Link className="tile-title" to={`/watch/${video._id}`}>{video.title}</Link><span className="hint">{note}</span></span>
        </div>
    )
}

function Actions({ video, onDelete }) {
    return (
        <div className="row" style={{ flexWrap: "nowrap", gap: 8 }}>
            <RoundButton label={`Edit ${video.title}`} icon="pencil" to={`/edit/${video._id}`} />
            <RoundButton label={`Delete ${video.title}`} icon="trash" onClick={() => onDelete(video)} />
        </div>
    )
}

function VideoTable({ videos, toggle, onDelete }) {
    return (
        <section className="tile tint-white" style={{ padding: 14 }}>
            <h2 className="table-title">Your videos</h2>
            <div className="table-box" tabIndex={0} role="region" aria-label="Your videos">
                <table className="table">
                    <thead><tr>
                        <th scope="col" style={{ width: "42%" }}>Video</th>
                        <th scope="col" className="number" style={{ width: "10%" }}>Views</th>
                        <th scope="col" style={{ width: "16%" }}>Uploaded</th>
                        <th scope="col" style={{ width: "18%" }}>Who can see it</th>
                        <th scope="col" style={{ width: "14%" }}>Actions</th>
                    </tr></thead>
                    <tbody>
                        {videos.map((video) => (
                            <tr key={video._id}>
                                <th scope="row"><Name video={video} note={duration(video.duration)} /></th>
                                <td className="number">{count(video.views)}</td>
                                <td>{timeAgo(video.createdAt)}</td>
                                <td>{toggle(video)}</td>
                                <td><Actions video={video} onDelete={onDelete} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

// A table is too wide for a phone, so each video becomes a card there.
function VideoCards({ videos, toggle, onDelete }) {
    return (
        <>
            <h2 className="page-title">Your videos</h2>
            <ul className="stack stack-tight">
                {videos.map((video) => (
                    <li className="tile manage-card tint-white" key={video._id}>
                        <Name video={video} note={plural(video.views, "view")} />
                        <div className="row between">{toggle(video)}<Actions video={video} onDelete={onDelete} /></div>
                    </li>
                ))}
            </ul>
        </>
    )
}

export default function Dashboard() {
    useTitle("Dashboard")
    const { user } = useAuth()
    const toast = useToast()
    const phone = useMedia("(max-width: 719px)")
    const [deleting, setDeleting] = useState(null)
    const [busy, setBusy] = useState(null)
    const { data, error, loading, reload, setData } = useLoad(async () => {
        const [stats, videos] = await Promise.all([api.stats(), api.myVideos()])
        return { stats, videos: videos.reverse() } // the API sends oldest first
    })

    const publish = async (video) => {
        setBusy(video._id)
        try {
            const { isPublished } = await api.togglePublish(video._id)
            setData((d) => ({ ...d, videos: d.videos.map((v) => (v._id === video._id ? { ...v, isPublished } : v)) }))
        } catch (err) { toast.error(err) } finally { setBusy(null) }
    }
    const toggle = (video) => <Switch label={`Public: ${video.title}`} on={video.isPublished} busy={busy === video._id} onChange={() => publish(video)} />

    const title = <div className="row between page-title"><h1>Dashboard</h1><Button kind="white" to={channelPath(user)}>See your channel</Button></div>
    if (loading) return <>{title}<RowsLoading /></>
    if (error) return <>{title}<ErrorState error={error} onRetry={reload} /></>

    const { stats, videos } = data
    const numbers = [["Views", stats.totalViews, "butter"], ["Likes", stats.totalLikes, "pink"], ["Subscribers", stats.totalSubscribers, "sky"], ["Videos", stats.totalVideos, "mint"]]
    const List = phone ? VideoCards : VideoTable
    return (
        <>
            {title}
            <dl className="stats">
                {numbers.map(([label, value, tint]) => <div className={`tile tint-${tint}`} key={label}><dt>{label}</dt><dd>{count(value)}</dd></div>)}
            </dl>
            {videos.length
                ? <List videos={videos} toggle={toggle} onDelete={setDeleting} />
                : <EmptyState icon="up" title="Your channel is ready" action={<Button kind="primary" to="/upload">Upload a video</Button>}>Upload your first video. It can be rough.</EmptyState>}
            {deleting && (
                <ConfirmDialog title="Delete this video?" text="Its comments and likes go with it. You can't undo this." action="Delete video" onClose={() => setDeleting(null)}
                    onConfirm={async () => { await api.deleteVideo(deleting._id); toast.show("Video deleted"); await reload({ quiet: true }) }} />
            )}
        </>
    )
}
