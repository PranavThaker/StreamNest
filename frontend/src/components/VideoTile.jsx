import { Link } from "react-router"
import { duration, plural, timeAgo, tintFor } from "../format"

export const channelPath = (user) => `/channel/${encodeURIComponent(user.username)}`

export function Thumb({ video }) {
    return (
        <span className="thumb">
            <img src={video.thumbnail.url} alt="" loading="lazy" />
            {!video.isPublished && <span className="badge badge-private">Private</span>}
            <span className="badge badge-time">{duration(video.duration)}</span>
        </span>
    )
}

// The standard video card. `children` go under the text, for buttons like Unlike.
export function VideoTile({ video, tint, hideChannel, children }) {
    return (
        <li className={`tile tile-video tilt tint-${tint ?? tintFor(video.owner?._id)}`}>
            <Link to={`/watch/${video._id}`}>
                <Thumb video={video} />
                <span className="tile-title">{video.title}</span>
            </Link>
            <span className="tile-meta">
                {!hideChannel && video.owner?.username && <Link to={channelPath(video.owner)}>{video.owner.fullname}</Link>}
                <span>{plural(video.views, "view")}, {timeAgo(video.createdAt)}</span>
            </span>
            {children}
        </li>
    )
}

export function VideoRow({ video, tint = "white", children }) {
    return (
        <li className={`tile video-row tint-${tint}`}>
            <Link to={`/watch/${video._id}`}>
                <img src={video.thumbnail.url} alt="" loading="lazy" />
                <span className="row-text">
                    <span className="tile-title">{video.title}</span>
                    <span>{video.owner?.fullname}, {duration(video.duration)}</span>
                </span>
            </Link>
            {children}
        </li>
    )
}

export function SideTile({ video }) {
    return (
        <li>
            <Link className={`tile side-tile tilt tint-${tintFor(video.owner?._id)}`} to={`/watch/${video._id}`}>
                <img src={video.thumbnail.url} alt="" loading="lazy" />
                <span className="row-text">
                    <span className="tile-title">{video.title}</span>
                    <span>{video.owner?.fullname}, {duration(video.duration)}</span>
                </span>
            </Link>
        </li>
    )
}
