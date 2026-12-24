import { useState } from "react"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import ChannelTile from "../components/ChannelTile"
import { EmptyState, ErrorState, VideosLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { VideoTile } from "../components/VideoTile"
import { useLoad, useTitle } from "../hooks"

export default function Subscriptions() {
    useTitle("Subscriptions")
    const { user } = useAuth()
    const toast = useToast()
    const [busy, setBusy] = useState(null)
    const { data, error, loading, reload, setData } = useLoad(async () => {
        const [channels, videos] = await Promise.all([api.subscriptions(user._id), api.videos()])
        return { channels, videos }
    }, [user._id])

    const unsubscribe = async (channel) => {
        setBusy(channel._id)
        try {
            await api.toggleSubscription(channel._id)
            setData((d) => ({ ...d, channels: d.channels.filter((c) => c._id !== channel._id) }))
            toast.show(`Unsubscribed from ${channel.fullname}`)
        } catch (err) { toast.error(err) } finally { setBusy(null) }
    }

    const followed = new Set(data?.channels.map((c) => c._id))
    const videos = data?.videos.filter((v) => followed.has(v.owner?._id)) ?? []
    return (
        <>
            <h1 className="page-title">Subscriptions</h1>
            {loading && <VideosLoading />}
            {error && <ErrorState error={error} onRetry={reload} />}
            {data && !data.channels.length && (
                <EmptyState tint="sky" icon="people" title="You don't follow anyone yet" action={<Button to="/">Find videos</Button>}>
                    Subscribe to a channel and its new videos land here.
                </EmptyState>
            )}
            {data?.channels.length > 0 && (
                <>
                    <ul className="grid grid-wide">
                        {data.channels.map((channel) => (
                            <ChannelTile key={channel._id} user={channel}>
                                <Button kind="white" busy={busy === channel._id} aria-label={`Unsubscribe from ${channel.fullname}`} onClick={() => unsubscribe(channel)}>Unsubscribe</Button>
                            </ChannelTile>
                        ))}
                    </ul>
                    <h2 className="section-title">New from them</h2>
                    {videos.length
                        ? <ul className="grid">{videos.map((video) => <VideoTile key={video._id} video={video} />)}</ul>
                        : <p className="page-title lead">They haven't published any videos yet.</p>}
                </>
            )}
        </>
    )
}
