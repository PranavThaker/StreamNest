import { useState } from "react"
import { api } from "../api"
import { Button } from "../components/Button"
import Icon from "../components/Icon"
import { EmptyState, ErrorState, VideosLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { VideoTile } from "../components/VideoTile"
import { pickVideos, plural } from "../format"
import { useLoad, useTitle } from "../hooks"

export default function Liked() {
    useTitle("Liked videos")
    const toast = useToast()
    const [busy, setBusy] = useState(null)
    // Liked videos come without their channel, so the details are taken from the full list.
    const { data: videos, error, loading, reload, setData } = useLoad(async () => {
        const [liked, all] = await Promise.all([api.likedVideos(), api.videos()])
        return pickVideos(liked.map((v) => v._id).reverse(), all)
    })

    const unlike = async (video) => {
        setBusy(video._id)
        try {
            await api.toggleVideoLike(video._id)
            setData((all) => all.filter((v) => v._id !== video._id))
        } catch (err) { toast.error(err) } finally { setBusy(null) }
    }

    return (
        <>
            <div className="tile big-pad tint-pink"><div className="row between">
                <h1>Liked videos</h1>
                {videos && <strong className="row lead"><Icon name="heart" size={32} />{plural(videos.length, "video")}</strong>}
            </div></div>
            {loading && <VideosLoading />}
            {error && <ErrorState error={error} onRetry={reload} />}
            {videos?.length === 0 && <EmptyState icon="heart" title="No likes yet" action={<Button to="/">Find videos</Button>}>Press Like on a video to keep it here.</EmptyState>}
            {videos?.length > 0 && (
                <ul className="grid grid-wide">
                    {videos.map((video) => (
                        <VideoTile key={video._id} video={video}>
                            <Button kind="white" icon="heart" iconFilled className="start" busy={busy === video._id} aria-label={`Unlike ${video.title}`} onClick={() => unlike(video)}>Unlike</Button>
                        </VideoTile>
                    ))}
                </ul>
            )}
        </>
    )
}
