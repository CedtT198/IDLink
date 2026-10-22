import { useState } from "react";
import { Link } from "react-router-dom";
import { TECHNOLOGIES } from "@/components/application/overview/Quickstarts";
import { TechIcon } from "@/components/application/overview/TechnologyPicker";
import "@/components/application/overview/overview.css";
import "@/components/getting-started/getting-started.css";
import { Tour, type TourStep } from "@/components/getting-started/Tutorial";

const PLATFORM_NAME = "IDLink"; // TODO: nom affiché de ta plateforme
const DOCS_URL = "#"; // TODO: lien vers ta documentation

interface NextStep {
    icon: string;
    title: string;
    text: string;
    to: string;
    action: string;
}

const NEXT_STEPS: NextStep[] = [
    {
        icon: "bx-group",
        title: "Manage Users",
        text: "View, search and manage the users who sign in to your applications.",
        to: "/dashboard/users",
        action: "Manage users",
    },
    {
        icon: "bx-shield-quarter",
        title: "Define Roles",
        text: "Create roles to control what each of your users is allowed to access.",
        to: "/dashboard/roles",
        action: "Manage roles",
    },
    {
        icon: "bx-log-in-circle",
        title: "Login Page",
        text: "Customize your login page to match your brand identity.",
        to: "/dashboard/end-user-login/overview",
        action: "Customize",
    },
    {
        icon: "bx-link-alt",
        title: "External Providers",
        text: "Let your users log in with the identity provider of their choice.",
        to: "/dashboard/external-providers",
        action: "Configure",
    },
    {
        icon: "bx-envelope",
        title: "Email Templates",
        text: "Customize the emails sent to your users, such as verification messages.",
        to: "/dashboard/email-template",
        action: "Customize",
    },
    {
        icon: "bx-shield",
        title: "Security",
        text: "See all our security features including Multi-Factor Authentication, anti-brute force and more.",
        to: "/dashboard/security",
        action: "View security",
    },
];

/** Étapes du tutoriel. Les cibles correspondent aux attributs data-tour du Sidebar. */
const TUTORIAL_STEPS: TourStep[] = [
    {
        target: '[data-tour="menu-applications"]',
        title: "Create your first application",
        text: "Everything starts here. Create an application to get your Client ID, then follow its quickstart to add authentication to your app.",
        placement: "right",
    },
    {
        target: '[data-tour="menu-user-management"]',
        title: "Manage users and roles",
        text: "See the users who sign in to your applications and define roles to control what each of them can access.",
        placement: "right",
    },
    {
        target: '[data-tour="menu-authentication"]',
        title: "Connect external providers",
        text: "Let your users log in with the identity provider of their choice.",
        placement: "right",
    },
    {
        target: '[data-tour="menu-end-user-design"]',
        title: "Make it yours",
        text: "Customize your login page and the emails sent to your users to match your brand identity.",
        placement: "right",
    },
    {
        target: '[data-tour="menu-logs"]',
        title: "Keep an eye on activity",
        text: "Review the actions taken in the dashboard and the authentications made by your users. You're all set!",
        placement: "right",
    },
];

export function GettingStarted() {
    const [tourOpen, setTourOpen] = useState(false);

    return (
        <>
            <h1 className="h2 text-dark mb-4">Let's Get Started</h1>
            <hr className="mb-2"/>

            {/* Bandeau d'accueil */}
            <div className="gs-banner mb-5">
                <i className="bx bxs-info-circle" />
                <span>
                    New to our platform? Configure your first authentifcation to get started.{" "}
                    {/* New to {PLATFORM_NAME}? Create your first application to get started.{" "} */}
                    <button
                        type="button"
                        className="btn btn-link p-0 align-baseline"
                        onClick={() => setTourOpen(true)}
                    >
                        Start the tutorial.
                    </button>
                </span>
            </div>

            {/* Start building */}
            <h2 className="h4 text-dark mb-3">Start Building</h2>
            <section className="gs-hero mb-5">
                <div className="gs-hero-text">
                    <h3 className="h4 text-dark mb-3">Integrate {PLATFORM_NAME} into your application</h3>
                    <p className="text-muted mb-4">
                        Add authentication to your application in minutes. Create an application, pick your
                        technology and follow the quickstart.
                    </p>
                    <div className="d-flex flex-wrap align-items-center gap-3">
                        <Link to="/dashboard/applications" className="btn btn-primary">
                            Create Application
                        </Link>
                        <a href={DOCS_URL} className="fw-semibold" target="_blank" rel="noreferrer">
                            Learn More
                        </a>
                    </div>
                </div>

                <div className="gs-bubbles" aria-label="Supported technologies">
                    {TECHNOLOGIES.map((tech) => (
                        <span key={tech.id} className="gs-bubble" title={tech.name}>
                            <TechIcon name={tech.name} icon={tech.icon} bg={tech.iconBg} fit={tech.iconFit} />
                        </span>
                    ))}
                </div>
            </section>

            {/* Next steps */}
            <h2 className="h4 text-dark mb-3">Next Steps</h2>
            <div className="row g-4 mb-5">
                {NEXT_STEPS.map((step) => (
                    <div key={step.title} className="col-12 col-xl-6">
                        <div className="gs-card">
                            <span className="avatar flex-shrink-0">
                                <span className="avatar-initial rounded bg-label-primary">
                                    <i className={`bx ${step.icon} fs-4`} />
                                </span>
                            </span>
                            <div className="d-flex flex-column align-items-start">
                                <h3 className="h6 text-dark mb-1">{step.title}</h3>
                                <p className="text-muted small mb-3">{step.text}</p>
                                <Link to={step.to} className="btn btn-dark btn-sm mt-auto">
                                    {step.action}
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tutoriel guidé */}
            <Tour steps={TUTORIAL_STEPS} open={tourOpen} onClose={() => setTourOpen(false)} />
        </>
    );
}