import { useMemo, useState } from "react";
import "./overview.css";
import { QuickstartDetail } from "./QuickStartDetail";
import { TechnologyPicker } from "./TechnologyPicker";
import type { QuickstartVariables } from "./Quickstarts";
import { TECHNOLOGIES } from "./Quickstarts";

interface Props {
    app: { idApplication: string; clientId: string };
    /** Variables additionnelles pour les snippets, ex: { domain: "test.idlink.com" } */
    variables?: QuickstartVariables;
    /** Appelé par "View in Application Settings" */
    onOpenSettings?: () => void;
}

const originKey = (idApplication: string) => `quickstart-origin:${idApplication}`;

function readOrigin(idApplication: string): string {
    try {
        return localStorage.getItem(originKey(idApplication)) ?? "";
    } catch {
        return "";
    }
}

export function Overview({ app, variables, onOpenSettings }: Props) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    // TODO: remplacer le localStorage par un champ de l'application (allowed origins) côté API
    const [origin, setOrigin] = useState(() => readOrigin(app.idApplication));

    const handleOriginChange = (value: string) => {
        setOrigin(value);
        try {
            localStorage.setItem(originKey(app.idApplication), value);
        } catch {
            /* stockage indisponible : l'origine reste en mémoire */
        }
    };

    const vars = useMemo<QuickstartVariables>(
        () => ({
            domain: "YOUR_DOMAIN", // TODO: domaine du tenant courant
            ...variables,
            clientId: app.clientId,
            origin: origin || "https://your-app.com",
        }),
        [variables, app.clientId, origin]
    );

    const tech = TECHNOLOGIES.find((t) => t.id === selectedId);

    if (!tech) {
        return <TechnologyPicker technologies={TECHNOLOGIES} onSelect={setSelectedId} />;
    }

    return (
        <QuickstartDetail
            tech={tech}
            variables={vars}
            origin={origin}
            onOriginChange={handleOriginChange}
            onBack={() => setSelectedId(null)}
            onOpenSettings={onOpenSettings}
        />
    );
}