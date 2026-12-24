import { Link } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import Icon from "../components/Icon"
import PlaylistTile from "../components/PlaylistTile"
import { EmptyState, ErrorState, RowsLoading } from "../components/States"
import { pickVideos, tintAt } from "../format"
import { useLoad, useTitle } from "../hooks"

// The phone version of the Playlists, Liked and History links in the header.
export default function Library() {
    useTitle("Library")
    const { user } = useAuth()
    const { data, error, loading, reload } = useLoad(async () => {
        const [playlists, videos] = await Promise.all([api.playlists(user._id), api.videos()])
        return playlists.reverse().map((playlist) => ({ playlist, videos: pickVideos(playlist.videos, videos) }))
    }, [user._id])

    return (
        <>
            <h1 className="page-title">Library</h1>
            <div className="library-links">
                <Link className="tile tint-pink" to="/liked"><Icon name="heart" size={34} /><h2>Liked</h2></Link>
                <Link className="tile tint-sky" to="/history"><Icon name="clock" size={34} /><h2>History</h2></Link>
            </div>
            <div className="row between" style={{ padding: "8px 6px 0" }}>
                <h2>Playlists</h2>
                <Button icon="plus" to="/playlists">New</Button>
            </div>
            {loading && <RowsLoading />}
            {error && <ErrorState error={error} onRetry={reload} />}
            {data?.length === 0 && <EmptyState tint="butter" icon="list" title="Start a playlist">Keep videos together for later.</EmptyState>}
            {data?.length > 0 && <ul className="grid library-lists">{data.map(({ playlist, videos }, i) => <PlaylistTile key={playlist._id} playlist={playlist} videos={videos} tint={tintAt(data.length - i)} />)}</ul>}
        </>
    )
}
