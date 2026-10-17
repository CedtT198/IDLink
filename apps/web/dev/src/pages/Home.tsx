import { Link } from 'react-router-dom'
import './Home.css'

/**
 * Compte de démo affiché aux visiteurs (recruteurs). Laisse `email` vide pour masquer
 * la section. Utilise un compte dédié, jamais ton compte admin : ces valeurs sont
 * publiques dans le JavaScript.
 */
const DEMO = { email: '', password: '' }

const GITHUB_URL = 'https://github.com/CedtT198'

type FeatureIcon = string[]

const ICONS: Record<string, FeatureIcon> = {
    key: [
        'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
    ],
    layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
    users: [
        'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
        'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
        'M23 21v-2a4 4 0 0 0-3-3.87',
        'M16 3.13a4 4 0 0 1 0 7.75',
    ],
    lock: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
    globe: [
        'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
        'M2 12h20',
        'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
    ],
    list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
    mail: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M22 6l-10 7L2 6'],
    layout: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M3 9h18', 'M9 21V9'],
    shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
}

function Icon({ name }: { name: keyof typeof ICONS }) {
    return (
        <svg
            className="idl-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {ICONS[name].map((d, i) => (
                <path key={i} d={d} />
            ))}
        </svg>
    )
}

const FEATURES = [
    {
        icon: 'key',
        title: 'OAuth 2.0 & OpenID Connect',
        text: 'Standards-compliant authorization code flow with PKCE, powered by Ory Hydra. Any OIDC-compatible application can plug in.',
    },
    {
        icon: 'layers',
        title: 'Multi-tenant by design',
        text: 'Organize applications into tenants and environments (development, staging, production), each with its own configuration.',
    },
    {
        icon: 'users',
        title: 'Roles & permissions',
        text: 'Role-based access control with owners and members per tenant, so every action is scoped to who is allowed to perform it.',
    },
    {
        icon: 'lock',
        title: 'Multi-factor authentication',
        text: 'Add a second factor with an authenticator app, an email code, or an SMS code, configurable per application.',
    },
    {
        icon: 'globe',
        title: 'Social sign-in',
        text: 'Let end users sign in with Google or Facebook, linked to a single IDLink identity.',
    },
    {
        icon: 'list',
        title: 'Audit logs',
        text: 'Every sensitive operation is recorded with its actor, target and outcome, and searchable from the dashboard.',
    },
    {
        icon: 'mail',
        title: 'Customizable emails',
        text: 'Verification and password-reset emails are templates you can edit to match your product.',
    },
    {
        icon: 'layout',
        title: 'Login page designer',
        text: 'Shape the end-user login experience from the dashboard: layout, branding and content, without redeploying.',
    },
    {
        icon: 'shield',
        title: 'Hardened by default',
        text: 'Rate limiting, account lockout after repeated failures, short-lived tokens, hashed credentials and strict CORS.',
    },
] as const

const FLOW = [
    {
        title: 'Authorization request',
        text: 'The application redirects the user to Hydra with a PKCE challenge. No client secret travels through the browser.',
    },
    {
        title: 'Login & consent',
        text: 'Hydra hands the login challenge to IDLink, which authenticates the user by password, social provider and MFA.',
    },
    {
        title: 'Code exchange',
        text: 'The application receives a one-time code and swaps it for tokens, proving possession of the PKCE verifier.',
    },
    {
        title: 'Authorized session',
        text: 'Tokens are short-lived and scoped. Sessions, refresh and logout are managed centrally.',
    },
]

const STACK = [
    'Ory Hydra',
    'NestJS',
    'TypeScript',
    'React',
    'PostgreSQL',
    'Drizzle ORM',
    'Redis',
    'Docker',
    'Caddy',
    'GitHub Actions',
    'Oracle Cloud',
]

export function Home() {
    return (
        <div className="idl">
            <header className="idl-nav">
                <a className="idl-brand" href="#top">
                    <span className="idl-logo" aria-hidden="true">
                        <Icon name="shield" />
                    </span>
                    IDLink
                </a>
                <nav className="idl-nav-links" aria-label="Sections">
                    <a href="#features">Features</a>
                    <a href="#flow">How it works</a>
                    <a href="#architecture">Architecture</a>
                    <a href="#stack">Stack</a>
                </nav>
                <Link className="idl-btn idl-btn-small" to="/dashboard">
                    Sign in
                </Link>
            </header>

            <main id="top">
                <section className="idl-hero">
                    <span className="idl-badge">OAuth 2.0 · OpenID Connect · Self-hosted</span>
                    <h1>
                        Identity and access management,
                        <br />
                        <span className="idl-gradient">built from the ground up.</span>
                    </h1>
                    <p className="idl-lead">
                        IDLink centralizes authentication for your applications: single sign-on, multi-factor
                        authentication, social login and tenant-level access control, on top of Ory Hydra.
                    </p>
                    <div className="idl-actions">
                        <Link className="idl-btn" to="/dashboard">
                            Open the dashboard
                        </Link>
                        <a className="idl-btn idl-btn-ghost" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                            View the source
                        </a>
                    </div>

                    <ul className="idl-stats" aria-label="Key figures">
                        <li>
                            <strong>2</strong>
                            <span>isolated Hydra instances</span>
                        </li>
                        <li>
                            <strong>3</strong>
                            <span>MFA methods</span>
                        </li>
                        <li>
                            <strong>PKCE</strong>
                            <span>on every flow</span>
                        </li>
                        <li>
                            <strong>100%</strong>
                            <span>self-hosted</span>
                        </li>
                    </ul>
                </section>

                <section id="features" className="idl-section">
                    <h2>Everything you need to secure your users</h2>
                    <p className="idl-sub">
                        A complete identity layer, managed from a single dashboard.
                    </p>
                    <div className="idl-grid">
                        {FEATURES.map((f) => (
                            <article className="idl-card" key={f.title}>
                                <span className="idl-card-icon">
                                    <Icon name={f.icon} />
                                </span>
                                <h3>{f.title}</h3>
                                <p>{f.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="flow" className="idl-section">
                    <h2>How a sign-in works</h2>
                    <p className="idl-sub">The authorization code flow with PKCE, step by step.</p>
                    <ol className="idl-steps">
                        {FLOW.map((s, i) => (
                            <li key={s.title}>
                                <span className="idl-step-n">{i + 1}</span>
                                <div>
                                    <h3>{s.title}</h3>
                                    <p>{s.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                <section id="architecture" className="idl-section">
                    <h2>Architecture</h2>
                    <p className="idl-sub">
                        Developers and end users live in two separate identity realms, each with its own Hydra instance
                        and database.
                    </p>
                    <div className="idl-arch" role="img" aria-label="Architecture diagram">
                        <div className="idl-arch-row">
                            <div className="idl-node idl-node-edge">Browser</div>
                        </div>
                        <div className="idl-arch-arrow" aria-hidden="true">↓ HTTPS</div>
                        <div className="idl-arch-row">
                            <div className="idl-node idl-node-edge">Caddy · automatic TLS</div>
                        </div>
                        <div className="idl-arch-arrow" aria-hidden="true">↓</div>
                        <div className="idl-arch-row idl-arch-3">
                            <div className="idl-node">Dashboard<small>React SPA</small></div>
                            <div className="idl-node idl-node-core">IDLink API<small>NestJS</small></div>
                            <div className="idl-node">Login<small>React SPA</small></div>
                        </div>
                        <div className="idl-arch-arrow" aria-hidden="true">↓ admin API (private network)</div>
                        <div className="idl-arch-row idl-arch-2">
                            <div className="idl-node idl-node-hydra">Hydra · developers<small>dashboard sign-in</small></div>
                            <div className="idl-node idl-node-hydra">Hydra · end users<small>your applications</small></div>
                        </div>
                        <div className="idl-arch-arrow" aria-hidden="true">↓</div>
                        <div className="idl-arch-row idl-arch-2">
                            <div className="idl-node idl-node-data">PostgreSQL</div>
                            <div className="idl-node idl-node-data">Redis</div>
                        </div>
                    </div>
                    <p className="idl-note">
                        Only the public endpoints are exposed. The Hydra admin APIs, PostgreSQL and Redis are reachable
                        only from the internal Docker network.
                    </p>
                </section>

                <section id="stack" className="idl-section">
                    <h2>Built with</h2>
                    <ul className="idl-chips">
                        {STACK.map((s) => (
                            <li key={s}>{s}</li>
                        ))}
                    </ul>
                </section>

                <section className="idl-cta">
                    <h2>See it in action</h2>
                    <p>
                        Sign in to the dashboard to create a tenant, register an application and watch the audit log
                        update in real time.
                    </p>
                    {DEMO.email && (
                        <div className="idl-demo">
                            <div>
                                <span>Demo account</span>
                                <code>{DEMO.email}</code>
                            </div>
                            <div>
                                <span>Password</span>
                                <code>{DEMO.password}</code>
                            </div>
                        </div>
                    )}
                    <Link className="idl-btn" to="/dashboard">
                        Open the dashboard
                    </Link>
                </section>
            </main>

            <footer className="idl-footer">
                <span>© {new Date().getFullYear()} IDLink · A portfolio project</span>
                <span className="idl-footer-links">
                    <a href="/privacy.html">Privacy Policy</a>
                    <a href="/terms.html">Terms of Service</a>
                    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                        GitHub
                    </a>
                </span>
            </footer>
        </div>
    )
}