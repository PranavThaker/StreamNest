import { Link } from "react-router"
import { tintFor } from "../format"
import Avatar from "./Avatar"
import { channelPath } from "./VideoTile"

// A person or channel in a list. `children` hold a button, such as Unsubscribe.
export default function ChannelTile({ user, note, as: Tag = "li", tint, children }) {
    return (
        <Tag className={`tile channel-tile tint-${tint ?? tintFor(user._id)}`}>
            <Link to={channelPath(user)}>
                <Avatar user={user} size={60} />
                <span className="channel-text"><strong>{user.fullname}</strong><span>{note ?? `@${user.username}`}</span></span>
            </Link>
            {children}
        </Tag>
    )
}
