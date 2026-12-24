import { useState } from "react"
import { Link } from "react-router"
import { api } from "../api"
import { useAuth } from "../auth"
import { plural, timeAgo } from "../format"
import { useLoad } from "../hooks"
import Avatar from "./Avatar"
import { Button } from "./Button"
import ConfirmDialog from "./ConfirmDialog"
import Field from "./Field"
import { ErrorState, RowsLoading } from "./States"
import { useToast } from "./Toast"
import { LikeButton } from "./Toggles"
import { channelPath } from "./VideoTile"

const PAGE = 10

// Used to write a new comment or tweet, and to edit one.
export function TextForm({ label, placeholder, start = "", action, rows = 2, kind = "ink", onSubmit, onCancel, className = "form" }) {
    const [text, setText] = useState(start)
    const [busy, setBusy] = useState(false)
    const toast = useToast()

    const submit = async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        setBusy(true)
        try {
            await onSubmit(text.trim())
            setText("")
        } catch (error) {
            toast.error(error)
        } finally {
            setBusy(false)
        }
    }
    return (
        <form className={className} onSubmit={submit}>
            <Field label={label} rows={rows} placeholder={placeholder} value={text} autoFocus={!!onCancel} onChange={(e) => setText(e.target.value)} />
            <div className="row">
                <Button kind={kind} type="submit" busy={busy}>{action}</Button>
                {onCancel && <Button kind="clear" onClick={onCancel}>Cancel</Button>}
            </div>
        </form>
    )
}

function Comment({ comment, mine, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false)
    if (editing) {
        return (
            <li><TextForm label="Edit your comment" action="Save comment" start={comment.content} onCancel={() => setEditing(false)}
                onSubmit={async (text) => { await onEdit(text); setEditing(false) }} /></li>
        )
    }
    return (
        <li className="comment">
            <Avatar user={comment.owner} size={48} />
            <div className="comment-body">
                <span><Link className="comment-by" to={channelPath(comment.owner)}>@{comment.owner.username}</Link> <span className="hint">{timeAgo(comment.createdAt)}</span></span>
                <p>{comment.content}</p>
                <div className="row">
                    <LikeButton small liked={comment.isLiked} likes={comment.likesCount} onToggle={() => api.toggleCommentLike(comment._id)} />
                    {mine && <Button kind="soft" className="btn-small" onClick={() => setEditing(true)}>Edit</Button>}
                    {mine && <Button kind="soft" className="btn-small" onClick={onDelete}>Delete</Button>}
                </div>
            </div>
        </li>
    )
}

export default function Comments({ videoId }) {
    const { user } = useAuth()
    const toast = useToast()
    const [limit, setLimit] = useState(PAGE)
    const [deleting, setDeleting] = useState(null)
    const [loadingMore, setLoadingMore] = useState(false)
    const { data, error, loading, reload, setData } = useLoad(() => api.comments(videoId, PAGE), [videoId])

    // Always asks for the whole list so far, so adding or deleting never skips or repeats one.
    const refresh = async (count = limit) => setData(await api.comments(videoId, count))

    const more = async () => {
        setLoadingMore(true)
        try {
            await refresh(limit + PAGE)
            setLimit(limit + PAGE)
        } catch (err) { toast.error(err) } finally { setLoadingMore(false) }
    }

    if (error) return <ErrorState error={error} onRetry={reload} />
    return (
        <section className="tile big-pad tint-white">
            <h2>{data ? plural(data.totalDocs, "comment") : "Comments"}</h2>
            <TextForm className="comment-form" label="Add a comment" placeholder="Say something kind or useful" action="Comment"
                onSubmit={async (text) => { await api.addComment(videoId, text); await refresh() }} />
            {loading ? <RowsLoading count={2} /> : (
                <ul className="comments">
                    {data.docs.map((comment) => (
                        <Comment key={comment._id} comment={comment} mine={comment.owner.username === user.username}
                            onEdit={async (text) => { await api.updateComment(comment._id, text); await refresh() }}
                            onDelete={() => setDeleting(comment)} />
                    ))}
                </ul>
            )}
            {data?.hasNextPage && <Button kind="soft" className="start" busy={loadingMore} onClick={more}>Show more comments</Button>}
            {deleting && (
                <ConfirmDialog title="Delete this comment?" text="You can't undo this." action="Delete comment" onClose={() => setDeleting(null)}
                    onConfirm={async () => { await api.deleteComment(deleting._id); await refresh() }} />
            )}
        </section>
    )
}
