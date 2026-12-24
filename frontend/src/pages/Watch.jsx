import { useMemo, useState } from "react"
import { useParams } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import ChannelTile from "../components/ChannelTile"
import Comments from "../components/Comments"
import Player from "../components/Player"
import SaveMenu from "../components/SaveMenu"
import { ErrorState, RowsLoading } from "../components/States"
import { LikeButton, SubscribeButton } from "../components/Toggles"
import { SideTile } from "../components/VideoTile"
import { plural, timeAgo } from "../format"
import { useLoad, useTitle } from "../hooks"

function UpNext({ current }) {
    const { data: videos, error } = useLoad(api.videos)
    // The same channel first, then everything else, newest first.
    const next = useMemo(() => {
        const others = (videos ?? []).filter((v) => v._id !== current._id)
        const same = others.filter((v) => v.owner?._id === current.owner?._id)
        return [...same.slice(0, 2), ...others.filter((v) => !same.slice(0, 2).includes(v))].slice(0, 10)
    }, [videos, current])

    // While loading, the column stays so that the player doesn't jump.
    if (error || (videos && !next.length)) return null
    return (
        <aside className="watch-side stack stack-tight">
            <h2 style={{ padding: "6px 8px" }}>More to watch</h2>
            <ul className="stack stack-tight">{next.map((video) => <SideTile key={video._id} video={video} />)}</ul>
        </aside>
    )
}

function WatchVideo({ videoId }) {
    const { user } = useAuth()
    const { data, error, loading, reload } = useLoad(async () => {
        const video = await api.video(videoId)
        const [channel, liked] = await Promise.all([api.channel(video.owner.username), api.likedVideos()])
        return { video, channel, isLiked: liked.some((v) => v._id === videoId) }
    }, [videoId])
    const [change, setChange] = useState(0) // +1 or -1 after you subscribe or unsubscribe here
    useTitle(data?.video.title ?? "Watch")

    if (loading) return <RowsLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />

    const { video, channel, isLiked } = data
    const mine = channel._id === user._id
    return (
        <div className="watch">
            <div className="watch-main stack">
                <Player video={video} />
                <h1 className="watch-title">{video.title}</h1>
                <div className="watch-actions">
                    <ChannelTile as="section" user={channel} tint="pink" note={plural(channel.subscribersCount + change, "subscriber")}>
                        {mine
                            ? <Button to={`/edit/${video._id}`}>Edit video</Button>
                            : <SubscribeButton channel={channel} onChange={(on) => setChange(on === channel.isSubscribed ? 0 : on ? 1 : -1)} />}
                    </ChannelTile>
                    <div className="tile action-tile tint-white">
                        <div className="row">
                            <LikeButton liked={isLiked} onToggle={() => api.toggleVideoLike(video._id)} />
                            <SaveMenu videoId={video._id} />
                        </div>
                    </div>
                </div>
                <section className="tile tint-white">
                    <strong>{plural(video.views, "view")}, {timeAgo(video.createdAt)}{!video.isPublished && ". Private, only you can see it"}</strong>
                    <p className="description">{video.description}</p>
                </section>
                <Comments videoId={video._id} />
            </div>
            <UpNext current={video} />
        </div>
    )
}

export default function Watch() {
    const { videoId } = useParams()
    return <WatchVideo key={videoId} videoId={videoId} />
}
