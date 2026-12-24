import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { publishVideo } from "../api"
import { useAuth } from "../auth"
import Avatar from "../components/Avatar"
import { Button } from "../components/Button"
import Field from "../components/Field"
import { DropZone } from "../components/FilePicker"
import Icon from "../components/Icon"
import { useToast } from "../components/Toast"
import { duration } from "../format"
import { usePreview, useTitle } from "../hooks"

function Progress({ share, onCancel }) {
    const percent = Math.floor(share * 100)
    // Once everything is sent, the server still has to store it. Cancelling then wouldn't stop it.
    const finishing = share >= 1
    return (
        <section className="tile big-pad tint-lilac">
            <h1>{finishing ? "Almost there" : "Uploading your video"}</h1>
            <span className="percent">{percent}%</span>
            <div className="progress" role="progressbar" aria-label="Upload" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><div style={{ width: `${percent}%` }} /></div>
            <p className="lead">{finishing ? "The server is saving your video. This can take a minute." : "Keep this tab open until it finishes."}</p>
            {!finishing && <Button kind="white" className="start" onClick={onCancel}>Cancel upload</Button>}
        </section>
    )
}

export default function Upload() {
    useTitle("Upload a video")
    const { user } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [videoFile, setVideoFile] = useState(null)
    const [thumbnail, setThumbnail] = useState(null)
    const [length, setLength] = useState(null)
    const [share, setShare] = useState(null) // null when not uploading, otherwise 0 to 1
    const job = useRef(null)
    const videoUrl = usePreview(videoFile)
    const thumbnailUrl = usePreview(thumbnail)
    const uploading = share !== null

    // Stop the upload when leaving this page, and warn before closing the tab.
    useEffect(() => () => job.current?.cancel(), [])
    useEffect(() => {
        if (!uploading) return
        const warn = (e) => e.preventDefault()
        addEventListener("beforeunload", warn)
        return () => removeEventListener("beforeunload", warn)
    }, [uploading])

    const submit = async (e) => {
        e.preventDefault()
        const missing = [!videoFile && "a video", !thumbnail && "a thumbnail", !title.trim() && "a title", !description.trim() && "a description"].filter(Boolean)
        if (missing.length) return toast.error(new Error(`Add ${new Intl.ListFormat("en").format(missing)} first.`))

        setShare(0)
        job.current = publishVideo({ title: title.trim(), description: description.trim(), videoFile, thumbnail }, setShare)
        try {
            await job.current.done
            job.current = null
            toast.show("Video published")
            navigate("/dashboard")
        } catch (error) {
            job.current = null
            setShare(null)
            if (error.status === -1) toast.show("Upload cancelled")
            else toast.error(error)
        }
    }

    if (uploading) return <Progress share={share} onCancel={() => job.current?.cancel()} />
    return (
        <>
            <h1 className="page-title">Upload a video</h1>
            <form className="columns" onSubmit={submit} noValidate>
                <div className="stack" style={{ flex: "1.3 1 min(100%, 520px)" }}>
                    <section className="tile tint-butter" style={{ padding: 20 }}>
                        <DropZone kind="video" icon="up" title="Drop your video here" hint="or choose a file, up to 100 MB" name={videoFile?.name} onPick={(file) => { setVideoFile(file); setLength(null) }} />
                        {/* Reads the length for the preview; never shown */}
                        {videoUrl && <video src={videoUrl} preload="metadata" hidden onLoadedMetadata={(e) => setLength(e.currentTarget.duration)} />}
                    </section>
                    <section className="tile big-pad tint-white" style={{ flex: 1 }}>
                        <Field label="Title" placeholder="Give it a name" value={title} onChange={(e) => setTitle(e.target.value)} />
                        <Field label="Description" rows={5} placeholder="What happens in it, and why should someone watch?" value={description} onChange={(e) => setDescription(e.target.value)} />
                        <div className="row" style={{ gap: 16 }}>
                            <Button kind="primary" type="submit" big>Publish video</Button>
                            <span className="hint" style={{ flex: "1 1 200px" }}>Everyone can see it once it is published. You can make it private from your dashboard.</span>
                        </div>
                    </section>
                </div>
                <div className="stack">
                    <section className="tile tint-sky" style={{ padding: 20 }}>
                        <DropZone kind="image" icon="image" title="Add a thumbnail" hint="A wide image works best" name={thumbnail?.name} onPick={setThumbnail} />
                    </section>
                    <section className="tile tint-lilac" style={{ padding: 20, flex: 1 }}>
                        <h2 style={{ padding: "4px 6px", fontSize: 24 }}>How it will look</h2>
                        <div className="tile preview-card tint-white">
                            {thumbnailUrl
                                ? <span className="thumb"><img src={thumbnailUrl} alt="" />{Number.isFinite(length) && length > 0 && <span className="badge badge-time">{duration(length)}</span>}</span>
                                : <span className="preview-blank"><Icon name="image" size={44} /></span>}
                            <span className="tile-title" style={{ margin: "0 8px" }}>{title.trim() || "Your title"}</span>
                            <span className="lead-by"><Avatar user={user} size={36} />{user.fullname}</span>
                        </div>
                    </section>
                </div>
            </form>
        </>
    )
}
