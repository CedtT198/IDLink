import type { ReactNode } from "react";

interface DangerRowProps {
    title: string;
    text: string;
    action: ReactNode;
}

function DangerRow({ title, text, action }: DangerRowProps) {
    return (
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4">
            <div>
                <h6 className="text-danger mb-1">{title}</h6>
                <p className="text-muted small mb-0">{text}</p>
            </div>
            <div className="flex-shrink-0">{action}</div>
        </div>
    );
}

interface DangerZoneProps {
    entity: string;
    deleteAction?: ReactNode;
    blockAction?: ReactNode;
    title?: string;
    deleteTitle?: string;
    deleteText?: string;
    blockTitle?: string;
    blockText?: string;
    className?: string;
}

export default function DangerZone({
    entity,
    deleteAction,
    blockAction,
    title = "Danger zone",
    deleteTitle = `Delete this ${entity}`,
    deleteText = `Please be aware that deleting this ${entity} is irreversible.`,
    blockTitle = `Block this ${entity}`,
    blockText = `Blocking this ${entity} temporarily prevents it from being used.`,
    className = "mb-4",
}: DangerZoneProps) {
    if (!deleteAction && !blockAction) return null;

    return (
        <section className={className} aria-labelledby="danger-title">
            <h2 id="danger-title" className="h5 text-danger mb-3">
                {title}
            </h2>
            <div className="card border border-danger">
                {blockAction && (
                    <DangerRow title={blockTitle} text={blockText} action={blockAction} />
                )}
                {blockAction && deleteAction && <hr className="m-0" />}
                {deleteAction && (
                    <DangerRow title={deleteTitle} text={deleteText} action={deleteAction} />
                )}
            </div>
        </section>
    );
}