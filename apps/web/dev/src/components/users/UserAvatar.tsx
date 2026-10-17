interface UserAvatarProps {
    email: string | null;
    name?: string | null;
    avatarUrl?: string | null;
    className?: string;
}

export default function UserAvatar({ email, name, avatarUrl, className }: UserAvatarProps) {
    const initial = (name?.trim()?.[0] ?? email?.trim()?.[0] ?? '?').toUpperCase();

    return (
        <div className={`avatar ${className}`}>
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