import { useState } from "react"
import { api } from "../api"
import { useAuth } from "../auth"
import { Button } from "../components/Button"
import Field from "../components/Field"
import PlaylistTile from "../components/PlaylistTile"
import { EmptyState, ErrorState, RowsLoading } from "../components/States"
import { useToast } from "../components/Toast"
import { pickVideos, tintAt } from "../format"
import { useLoad, useTitle } from "../hooks"

// Shared by "New playlist" here and "Edit" on the playlist page.
export function PlaylistForm({ playlist, action, onSubmit, onCancel }) {
    const [name, setName] = useState(playlist?.name ?? "")
    const [description, setDescription] = useState(playlist?.description ?? "")
    const [busy, setBusy] = useState(false)
    const toast = useToast()

    const submit = async (e) => {
        e.preventDefault()
        if (!name.trim() || !description.trim()) return toast.error(new Error("Add a name and a description."))
        setBusy(true)
        try {
            await onSubmit({ name: name.trim(), description: description.trim() })
            setName("")
            setDescription("")
        } catch (error) { toast.error(error) } finally { setBusy(false) }
    }
    return (
        <form className="form" onSubmit={submit}>
            <Field label="Name" placeholder="Rainy evenings" required value={name} onChange={(e) => setName(e.target.value)} />
            <Field label="Description" rows={3} placeholder="What belongs in here?" required value={description} onChange={(e) => setDescription(e.target.value)} />
            <div className="row">
                <Button type="submit" busy={busy}>{action}</Button>
                {onCancel && <Button kind="clear" onClick={onCancel}>Cancel</Button>}
            </div>
        </form>
    )
}

export default function Playlists() {
    useTitle("Playlists")
    const { user } = useAuth()
    const toast = useToast()
    const { data, error, loading, reload } = useLoad(async () => {
        const [playlists, videos] = await Promise.all([api.playlists(user._id), api.videos()])
        return playlists.reverse().map((playlist) => ({ playlist, videos: pickVideos(playlist.videos, videos) }))
    }, [user._id])

    const create = async (body) => {
        const made = await api.createPlaylist(body)
        toast.show(`${made.name} is ready`)
        await reload({ quiet: true })
    }

    return (
        <>
            <h1 className="page-title">Playlists</h1>
            <div className="columns columns-top">
                <div className="major">
                    {loading && <RowsLoading />}
                    {error && <ErrorState error={error} onRetry={reload} />}
                    {data?.length === 0 && <EmptyState tint="pink" icon="list" title="Start a playlist">Keep videos together for later. Make one here, then use Save on any video.</EmptyState>}
                    {data?.length > 0 && (
                        <ul className="grid">{data.map(({ playlist, videos }, i) => <PlaylistTile key={playlist._id} playlist={playlist} videos={videos} tint={tintAt(data.length - i - 1)} />)}</ul>
                    )}
                </div>
                <section className="tile tint-white">
                    <h2>New playlist</h2>
                    <PlaylistForm action="Create playlist" onSubmit={create} />
                </section>
            </div>
        </>
    )
}
