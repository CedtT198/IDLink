interface ApplicationLogoProps {
    name?: string;
    avatarUrl?: string | null;
}

export default function ApplicationLogo({ name, avatarUrl }: ApplicationLogoProps) {
    const initial = (name?.trim()?.[0] ?? '?').toUpperCase();

    return (
        <div className="avatar my-0 p-4 me-3">
            {avatarUrl ? (
                <img src={avatarUrl} alt="" className="w-px-40 h-auto rounded" />
            ) : (
                <span className="avatar-initial rounded bg-label-info">
                    {initial}
                </span>
            )}
        </div>
    );
}