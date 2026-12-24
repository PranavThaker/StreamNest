import { Link } from "react-router"
import { plural } from "../format"
import Icon from "./Icon"

// Up to three thumbnails, spread like cards.
export function Fan({ videos }) {
    if (!videos.length) return <span className="fan"><span className="fan-empty"><Icon name="list" size={36} /></span></span>
    return <span className="fan" aria-hidden="true">{videos.slice(0, 3).map((v) => <img key={v._id} src={v.thumbnail.url} alt="" loading="lazy" />)}</span>
}

export default function PlaylistTile({ playlist, videos, tint }) {
    return (
        <li>
            <Link className={`tile tilt tint-${tint}`} style={{ height: "100%" }} to={`/playlist/${playlist._id}`}>
                <Fan videos={videos} />
                <h2>{playlist.name}</h2>
                <span className="tile-meta" style={{ padding: 0, fontWeight: 400 }}>
                    <span className="clamp">{playlist.description}</span>
                    <strong>{plural(videos.length, "video")}</strong>
                </span>
            </Link>
        </li>
    )
}
