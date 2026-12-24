import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import { EmptyState, ErrorState, RowsLoading } from "../components/States"
import { VideoRow } from "../components/VideoTile"
import { useLoad, useTitle } from "../hooks"

export default function History() {
    useTitle("Watch history")
    const { user } = useAuth()
    const { data, error, loading, reload } = useLoad(api.history)
    // Leave out videos that their owner has since made private.
    const videos = data?.filter((v) => v.isPublished || v.owner?._id === user._id)

    return (
        <>
            <h1 className="page-title">Watch history</h1>
            {loading && <RowsLoading />}
            {error && <ErrorState error={error} onRetry={reload} />}
            {videos?.length === 0 && <EmptyState tint="lilac" icon="clock" title="Nothing watched yet" action={<Button to="/">Find videos</Button>}>Videos you open are kept here, newest first.</EmptyState>}
            {videos?.length > 0 && (
                <>
                    <p className="lead" style={{ padding: "0 8px" }}>The last video you opened is first.</p>
                    <ul className="stack stack-tight">{videos.map((video, i) => <VideoRow key={video._id} video={video} tint={i ? "white" : "lilac"} />)}</ul>
                </>
            )}
        </>
    )
}
