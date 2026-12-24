import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import Avatar from "../components/Avatar"
import { Button } from "../components/Button"
import ChannelTile from "../components/ChannelTile"
import PlaylistTile from "../components/PlaylistTile"
import { EmptyState, ErrorState, RowsLoading, VideosLoading } from "../components/States"
import { SubscribeButton } from "../components/Toggles"
import Tweets from "../components/Tweets"
import { VideoTile } from "../components/VideoTile"
import { pickVideos, plural, tintAt } from "../format"
import { useLoad, useTitle } from "../hooks"

const TABS = ["Videos", "Playlists", "Tweets", "Subscribers", "Subscriptions"]

function Videos({ channel, mine }) {
    const { data, error, loading, reload } = useLoad(async () => {
        if (!mine) return (await api.videos()).filter((v) => v.owner?._id === channel._id)
        return (await api.myVideos()).reverse() // includes private ones; the API sends oldest first
    }, [channel._id])
    if (loading) return <VideosLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />
    if (!data.length) {
        return mine
            ? <EmptyState tint="butter" icon="up" title="Your channel is ready" action={<Button to="/upload">Upload a video</Button>}>Upload your first video. It can be rough.</EmptyState>
            : <EmptyState tint="butter" icon="up" title="No videos yet">{channel.fullname} hasn't published anything.</EmptyState>
    }
    return <ul className="grid">{data.map((video, i) => <VideoTile key={video._id} video={video} hideChannel tint={tintAt(i)} />)}</ul>
}

function Playlists({ channel, mine }) {
    const { data, error, loading, reload } = useLoad(async () => {
        const [playlists, videos] = await Promise.all([api.playlists(channel._id), api.videos()])
        return playlists.reverse().map((playlist) => ({ playlist, videos: pickVideos(playlist.videos, videos) }))
    }, [channel._id])
    if (loading) return <RowsLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />
    if (!data.length) {
        return mine
            ? <EmptyState tint="pink" icon="list" title="Start a playlist" action={<Button to="/playlists">Create playlist</Button>}>Keep videos together for later.</EmptyState>
            : <EmptyState tint="pink" icon="list" title="No playlists yet">{channel.fullname} hasn't made any.</EmptyState>
    }
    return <ul className="grid grid-wide">{data.map(({ playlist, videos }, i) => <PlaylistTile key={playlist._id} playlist={playlist} videos={videos} tint={tintAt(i + 1)} />)}</ul>
}

function People({ load, empty }) {
    const { data, error, loading, reload } = useLoad(load)
    if (loading) return <RowsLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />
    if (!data.length) return <EmptyState tint="sky" icon="people" title="Nobody here yet">{empty}</EmptyState>
    return <ul className="grid grid-wide">{data.map((person) => <ChannelTile key={person._id} user={person} />)}</ul>
}

function ChannelPage({ username }) {
    const { user } = useAuth()
    const { data: channel, error, loading, reload, setData } = useLoad(() => api.channel(username), [username])
    const [params] = useSearchParams()
    const [coverBroken, setCoverBroken] = useState(false)
    useTitle(channel?.fullname ?? "Channel")

    if (loading) return <RowsLoading />
    if (error) return <ErrorState error={error} onRetry={reload} />

    const mine = channel._id === user._id
    const tab = TABS.find((t) => t.toLowerCase() === params.get("tab")) ?? "Videos"
    const props = { channel, mine }
    const countSubscriber = (on) => setData((c) => ({ ...c, subscribersCount: c.subscribersCount + (on ? 1 : -1) }))

    return (
        <>
            <section className={`tile hero tint-${mine ? "white" : "pink"}`}>
                {channel.coverImage?.url && !coverBroken
                    ? <img className="hero-cover" src={channel.coverImage.url} alt="" onError={() => setCoverBroken(true)} />
                    : <div className="hero-cover" />}
                <div className="hero-body">
                    <span className="hero-avatar"><Avatar user={channel} size={136} ring={8} /></span>
                    <div className="hero-text">
                        <h1>{channel.fullname}</h1>
                        <span>@{channel.username}, {plural(channel.subscribersCount, "subscriber")}, {plural(channel.channelsSubscribedToCount, "subscription")}</span>
                    </div>
                    <div className="row">
                        {mine
                            ? <><Button to="/dashboard" big>Dashboard</Button><Button kind="soft" to="/settings" big>Edit channel</Button></>
                            : <SubscribeButton big channel={channel} onChange={countSubscriber} />}
                    </div>
                </div>
            </section>
            <nav className="tabs" aria-label="Channel sections">
                {TABS.map((name) => (
                    <Link key={name} to={`?tab=${name.toLowerCase()}`} replace preventScrollReset aria-current={name === tab ? "page" : undefined}>{name}</Link>
                ))}
            </nav>
            {tab === "Videos" && <Videos {...props} />}
            {tab === "Playlists" && <Playlists {...props} />}
            {tab === "Tweets" && <Tweets {...props} />}
            {tab === "Subscribers" && <People key="in" load={() => api.subscribers(channel._id)} empty="No one has subscribed yet." />}
            {tab === "Subscriptions" && <People key="out" load={() => api.subscriptions(channel._id)} empty="No subscriptions yet." />}
        </>
    )
}

export default function Channel() {
    const { username } = useParams()
    return <ChannelPage key={username} username={username} />
}
