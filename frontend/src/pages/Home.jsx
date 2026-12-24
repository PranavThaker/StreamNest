import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import Avatar from "../components/Avatar"
import { Button } from "../components/Button"
import Icon from "../components/Icon"
import { Fan } from "../components/PlaylistTile"
import { EmptyState, ErrorState, VideosLoading } from "../components/States"
import { LikeButton } from "../components/Toggles"
import { VideoTile } from "../components/VideoTile"
import { count, duration, pickVideos, plural } from "../format"
import { useLoad, useTitle } from "../hooks"

const STEP = 12

// The backend has no search yet, so this looks through the loaded list.
function search(videos, query) {
    const words = query.toLowerCase().split(/\s+/)
    return videos.filter((v) => {
        const text = `${v.title} ${v.description} ${v.owner?.fullname} ${v.owner?.username}`.toLowerCase()
        return words.every((word) => text.includes(word))
    })
}

// The newest tweet from anyone you follow.
async function latestTweet(userId) {
    const channels = await api.subscriptions(userId)
    const lists = await Promise.all(channels.slice(0, 8).map(async (channel) => {
        const [tweet] = await api.tweets(channel._id)
        return tweet && { ...tweet, channel }
    }))
    return lists.filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
}

function LeadTile({ video, main }) {
    return (
        <Link className={`tile lead-tile tilt ${main ? "lead-main tint-tomato" : "tint-butter"}`} to={`/watch/${video._id}`}>
            <img src={video.thumbnail.url} alt="" />
            <span className="lead-name">{video.title}</span>
            <span className="lead-by"><Avatar user={video.owner} size={40} /><span>{video.owner?.fullname}, {duration(video.duration)}</span></span>
        </Link>
    )
}

function ChannelNumbers({ stats }) {
    const rows = [["Views", stats?.totalViews, "butter"], ["Likes", stats?.totalLikes, "pink"], ["Subscribers", stats?.totalSubscribers, "sky"], ["Videos", stats?.totalVideos, "mint"]]
    return (
        <section className="tile tint-ink">
            <h2>Your channel</h2>
            <dl className="numbers">
                {rows.map(([label, value, colour]) => (
                    <div key={label}><dt>{label}</dt><dd style={{ color: `var(--${colour})` }}>{value === undefined ? "–" : count(value)}</dd></div>
                ))}
            </dl>
            <Button kind="white" to="/dashboard" style={{ marginTop: "auto" }}>Open dashboard</Button>
        </section>
    )
}

function Results({ videos, query }) {
    const found = search(videos, query)
    if (!found.length) {
        return (
            <EmptyState icon="search" title={`No videos match “${query}”`} action={<Button kind="soft" to="/">Clear search</Button>}>
                Check the spelling or try one word.
            </EmptyState>
        )
    }
    return (
        <>
            <h1 className="page-title">{plural(found.length, "video")} for “{query}”</h1>
            <ul className="grid">{found.map((video) => <VideoTile key={video._id} video={video} />)}</ul>
        </>
    )
}

export default function Home() {
    const { user } = useAuth()
    const [params] = useSearchParams()
    const query = params.get("q")?.trim()
    useTitle(query ? `Search: ${query}` : "Home")

    const { data: videos, error, loading, reload } = useLoad(api.videos)
    // These fill in small tiles. If one fails, the rest of the page still works.
    const stats = useLoad(api.stats).data
    const tweet = useLoad(() => latestTweet(user._id), [user._id]).data
    const playlists = useLoad(() => api.playlists(user._id), [user._id]).data

    const [sort, setSort] = useState("Newest")
    const [shown, setShown] = useState(STEP)
    const more = useMemo(() => {
        if (!videos) return []
        return sort === "Newest" ? videos.slice(6) : [...videos].sort((a, b) => b.views - a.views)
    }, [videos, sort])

    if (loading) return <VideosLoading count={8} />
    if (error) return <ErrorState error={error} onRetry={reload} />
    if (query) return <Results videos={videos} query={query} />
    if (!videos.length) {
        return (
            <EmptyState tint="butter" icon="up" title="No videos yet" action={<Button to="/upload">Upload a video</Button>}>
                Be the first. Upload a video and it shows up here.
            </EmptyState>
        )
    }

    const playlist = playlists?.map((p) => ({ ...p, items: pickVideos(p.videos, videos) })).reverse().find((p) => p.items.length)
    return (
        <>
            <h1 className="hidden">Home</h1>
            <div className="lead-row">
                <LeadTile video={videos[0]} main />
                {videos[1] && <LeadTile video={videos[1]} />}
                <ChannelNumbers stats={stats} />
            </div>
            {videos.length > 2 && <ul className="grid">{videos.slice(2, 6).map((video) => <VideoTile key={video._id} video={video} />)}</ul>}
            <div className="lead-row">
                {tweet && (
                    <section className="tile tint-butter">
                        <Link className="row plain-link" to={`/channel/${encodeURIComponent(tweet.channel.username)}?tab=tweets`}>
                            <Avatar user={tweet.channel} size={36} /><strong>{tweet.channel.fullname} tweeted</strong>
                        </Link>
                        <p className="tweet-quote">{tweet.content}</p>
                        <div style={{ marginTop: "auto" }}><LikeButton kind="white" liked={tweet.isLiked} onToggle={() => api.toggleTweetLike(tweet._id)} /></div>
                    </section>
                )}
                {playlist && (
                    <Link className="tile lead-main playlist-lead tilt tint-white" to={`/playlist/${playlist._id}`}>
                        <span className="stack" style={{ gap: 8 }}><span className="tile-heading">{playlist.name}</span><strong>Your playlist, {plural(playlist.items.length, "video")}</strong></span>
                        <Fan videos={playlist.items} />
                    </Link>
                )}
                <Link className="tile tilt tint-lilac" style={{ justifyContent: "space-between" }} to="/upload">
                    <span className="tile-heading">Got a video to share?</span><Icon name="up" size={52} />
                </Link>
            </div>
            {videos.length > 6 && (
                <>
                    <div className="row between section-title">
                        <h2 style={{ fontSize: "inherit" }}>More videos</h2>
                        <div className="tabs" role="group" aria-label="Sort videos">
                            {["Newest", "Most viewed"].map((name) => (
                                <button key={name} type="button" aria-pressed={sort === name} onClick={() => { setSort(name); setShown(STEP) }}>{name}</button>
                            ))}
                        </div>
                    </div>
                    <ul className="grid">{more.slice(0, shown).map((video) => <VideoTile key={video._id} video={video} />)}</ul>
                    {more.length > shown && <Button kind="white" className="start" onClick={() => setShown(shown + STEP)}>Show more videos</Button>}
                </>
            )}
        </>
    )
}
