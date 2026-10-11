import { useMemo, useState } from "react";
import type { Technology } from "./Quickstarts";

/** Tuile d'icône : logo si disponible, sinon initiale. */
export function TechIcon({
    name,
    icon,
    bg,
    fit = "contain",
}: {
    name: string;
    icon?: string;
    /** Couleur de fond de la tuile (ex: "#f7df1e") */
    bg?: string;
    /** "cover" : l'image remplit toute la tuile, sans marge */
    fit?: "contain" | "cover";
}) {
    const [failed, setFailed] = useState(false);

    return (
        <span
            className={`qs-tech-icon ${fit === "cover" ? "qs-tech-icon--fill" : ""}`}
            style={bg ? { background: bg } : undefined}
            aria-hidden="true"
        >
            {icon && !failed ? (
                <img src={icon} alt="" onError={() => setFailed(true)} />
            ) : (
                <span className="fw-bold text-primary">{name.charAt(0)}</span>
            )}
        </span>
    );
}

interface Props {
    technologies: Technology[];
    onSelect: (id: string) => void;
}

export function TechnologyPicker({ technologies, onSelect }: Props) {
    const [query, setQuery] = useState("");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q ? technologies.filter((t) => t.name.toLowerCase().includes(q)) : technologies;
    }, [technologies, query]);

    return (
        <div>
            <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-3 mb-4">
                <h4 className="mb-0 text-dark">What technology are you using?</h4>
                <div className="input-group input-group-merge qs-search flex-grow-1">
                    <span className="input-group-text">
                        <i className="bx bx-search" />
                    </span>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by technology name"
                        aria-label="Search by technology name"
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </div>

            {filtered.length === 0 ? (
                <p className="text-muted">No technology matches “{query}”.</p>
            ) : (
                <div className="row g-3">
                    {filtered.map((tech) => (
                        <div key={tech.id} className="col-12 col-md-6 col-xl-4">
                            <button type="button" className="qs-tech" onClick={() => onSelect(tech.id)}>
                                <TechIcon name={tech.name} icon={tech.icon} bg={tech.iconBg} fit={tech.iconFit} />
                                <span>{tech.name}</span>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}