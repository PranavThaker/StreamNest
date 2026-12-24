import { useRef, useState } from "react"
import { duration } from "../format"
import { RoundButton } from "./Button"

const PLAY = "M4 2 L16 9 L4 16Z"
const PAUSE = "M4 2 H7.5 V16 H4Z M10.5 2 H14 V16 H10.5Z"

export default function Player({ video }) {
    const box = useRef(null)
    const media = useRef(null)
    const [playing, setPlaying] = useState(false)
    const [muted, setMuted] = useState(false)
    const [time, setTime] = useState(0)
    const [length, setLength] = useState(video.duration || 0)
    const [failed, setFailed] = useState(false)

    const toggle = () => {
        const el = media.current
        if (el.paused) el.play().catch(() => { /* a failed file shows its message through onError */ })
        else el.pause()
    }
    const seek = (e) => {
        media.current.currentTime = Number(e.target.value)
        setTime(Number(e.target.value))
    }
    const mute = () => { media.current.muted = !media.current.muted }
    const fullScreen = () => {
        if (document.fullscreenElement) document.exitFullscreen()
        else if (box.current.requestFullscreen) box.current.requestFullscreen().catch(() => { })
        else media.current.webkitEnterFullscreen?.() // iPhones only allow the video itself
    }

    return (
        <section ref={box} className="tile player tint-ink" aria-label="Video player">
            <video ref={media} src={video.videoFile.url} poster={video.thumbnail.url} preload="metadata" playsInline onClick={toggle}
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
                onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
                onError={() => setFailed(true)} />
            {failed
                ? <p role="alert">This video file can't be played. It may have been removed from storage.</p>
                : <div className="player-controls">
                    <button type="button" className="round round-play" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
                        <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden="true"><path d={playing ? PAUSE : PLAY} fill="currentColor" /></svg>
                    </button>
                    <input type="range" min="0" max={length || 1} step="any" value={Math.min(time, length)} onChange={seek}
                        aria-label="Position in video" aria-valuetext={`${duration(time)} of ${duration(length)}`} />
                    <span className="player-time">{duration(time)} / {duration(length)}</span>
                    <RoundButton className="round-dark sound-button" label={muted ? "Turn sound on" : "Turn sound off"} icon={muted ? "muted" : "sound"} onClick={mute} />
                    <RoundButton className="round-dark" label="Full screen" icon="full" onClick={fullScreen} />
                </div>}
        </section>
    )
}
