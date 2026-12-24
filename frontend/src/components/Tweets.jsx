import { useState } from "react"
import { api } from "../api"
import { tintAt, timeAgo } from "../format"
import { useLoad } from "../hooks"
import { Button } from "./Button"
import { TextForm } from "./Comments"
import ConfirmDialog from "./ConfirmDialog"
import { EmptyState, ErrorState, RowsLoading } from "./States"
import { LikeButton } from "./Toggles"

function Tweet({ tweet, tint, mine, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false)
    if (editing) {
        return (
            <li className={`tile on-colour tint-${tint}`}>
                <TextForm label="Edit your tweet" action="Save tweet" rows={3} start={tweet.content} onCancel={() => setEditing(false)}
                    onSubmit={async (text) => { await onEdit(text); setEditing(false) }} />
            </li>
        )
    }
    return (
        <li className={`tile tweet tint-${tint}`}>
            <p>{tweet.content}</p>
            <div className="row">
                <LikeButton kind="white" liked={tweet.isLiked} likes={tweet.likesCount} onToggle={() => api.toggleTweetLike(tweet._id)} />
                {mine && <Button kind="clear" onClick={() => setEditing(true)}>Edit</Button>}
                {mine && <Button kind="clear" onClick={onDelete}>Delete</Button>}
                <span className="push">{timeAgo(tweet.createdAt)}</span>
            </div>
        </li>
    )
}

export default function Tweets({ channel, mine }) {
    const [deleting, setDeleting] = useState(null)
    const { data: tweets, error, loading, reload } = useLoad(() => api.tweets(channel._id), [channel._id])
    const refresh = () => reload({ quiet: true })

    if (error) return <ErrorState error={error} onRetry={reload} />
    if (loading) return <RowsLoading />

    const list = tweets.map((tweet, i) => (
        <Tweet key={tweet._id} tweet={tweet} mine={mine} tint={tintAt(tweets.length - i)}
            onEdit={async (text) => { await api.updateTweet(tweet._id, text); await refresh() }} onDelete={() => setDeleting(tweet)} />
    ))

    if (!mine) {
        if (!tweets.length) return <EmptyState tint="sky" icon="pencil" title="No tweets yet">{channel.fullname} hasn't posted anything.</EmptyState>
        return <ul className="grid grid-wide">{list}</ul>
    }
    return (
        <div className="columns columns-top">
            <section className="tile tint-ink on-colour">
                <TextForm label="Write a tweet" placeholder="What are you working on?" action="Tweet" kind="primary" rows={5}
                    onSubmit={async (text) => { await api.addTweet(text); await refresh() }} />
            </section>
            {tweets.length
                ? <ul className="stack major">{list}</ul>
                : <div className="major"><EmptyState tint="sky" icon="pencil" title="Nothing here yet">Your first tweet will show up here.</EmptyState></div>}
            {deleting && (
                <ConfirmDialog title="Delete this tweet?" text="You can't undo this." action="Delete tweet" onClose={() => setDeleting(null)}
                    onConfirm={async () => { await api.deleteTweet(deleting._id); await refresh() }} />
            )}
        </div>
    )
}
