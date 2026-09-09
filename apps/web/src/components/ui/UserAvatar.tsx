interface UserAvatarProps {
    email: string;
    name?: string;
    avatarUrl?: string | null;
}

export default function UserAvatar({ email, name, avatarUrl }: UserAvatarProps) {
    const initial = (name?.trim()?.[0] ?? email?.trim()?.[0] ?? '?').toUpperCase();

    return (
        <div className="avatar avatar-online">
            {avatarUrl ? (
                <img src={avatarUrl} alt="" className={"w-px-40 h-auto rounded-circle"} />
            ) : (
                <span className="avatar-initial rounded-circle bg-label-primary">
                    {initial}
                </span>
            )}
        </div>
    );
}