import { useState } from "react"
import { api } from "../api"
import { useAuth } from "../auth"
import { useLoad } from "../hooks"
import { Button } from "./Button"
import Icon from "./Icon"
import Menu from "./Menu"
import { useToast } from "./Toast"

export default function SaveMenu({ videoId }) {
    const { user } = useAuth()
    const toast = useToast()
    const { data: playlists, error, reload, setData } = useLoad(() => api.playlists(user._id), [user._id])
    const [busy, setBusy] = useState(null)

    const change = async (playlist, add) => {
        setBusy(playlist._id)
        try {
            const updated = await (add ? api.addToPlaylist : api.removeFromPlaylist)(videoId, playlist._id)
            setData((all) => all.map((p) => (p._id === updated._id ? updated : p)))
            toast.show(add ? `Saved to ${playlist.name}` : `Removed from ${playlist.name}`)
        } catch (err) { toast.error(err) } finally { setBusy(null) }
    }

    return (
        <Menu trigger={<><Icon name="plus" size={20} />Save</>} triggerClass="btn btn-soft" panelClass="save-panel" onOpen={() => error && reload()}>
            <h2>Save to playlist</h2>
            {error && <p>Your playlists didn't load. Close this and try again.</p>}
            {playlists?.length === 0 && <p>You don't have any playlists yet.</p>}
            {playlists?.length > 0 && (
                <ul>
                    {playlists.map((playlist) => (
                        <li key={playlist._id}>
                            <label>
                                <input type="checkbox" checked={playlist.videos.includes(videoId)} disabled={busy === playlist._id}
                                    onChange={(e) => change(playlist, e.target.checked)} />
                                {playlist.name}
                            </label>
                        </li>
                    ))}
                </ul>
            )}
            <Button kind="white" to="/playlists">New playlist</Button>
        </Menu>
    )
}
