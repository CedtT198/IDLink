import { useTenantStore } from '@/store/tenant-store';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface Item {
    label: string;
    /** Classe Boxicons, ex: 'bx-cog' */
    icon: string;
    to: string;
}

interface MenuItem {
    label: string;
    /** Classe Boxicons, ex: 'bx-group' */
    icon: string;
    children: { label: string; to: string }[];
}

type MenuEntry = Item | MenuItem;

const menuItems: MenuEntry[] = [
    {
        label: 'Get started',
        icon: 'bxs-zap',
        to: ''
    },
    {
        label: 'Applications',
        icon: 'bx-layer',
        to: 'applications'
    },
    {
        label: 'User management',
        icon: 'bx-group',
        children: [
            { label: 'Users', to: 'users' },
            { label: 'Roles', to: 'roles' },
        ],
    },
    {
        label: 'Authentication',
        icon: 'bx-key',
        children: [
            { label: 'External provider', to: 'external-providers' },
        ],
    },
    {
        label: 'End-User Design',
        icon: 'bx-palette',
        children: [
            { label: 'Login page', to: 'end-user-login/overview' },
            { label: 'Email template', to: 'email-template' },
        ],
    },
    {
        label: 'Security',
        icon: 'bx-shield-alt-2',
        to: 'security'
    },
    {
        label: 'Logs',
        icon: 'bx-terminal',
        to: 'logs'
    },
    {
        label: 'Settings',
        icon: 'bx-cog',
        to: '/dashboard/tenant'
    },
];

function isMenuItem(item: MenuEntry): item is MenuItem {
    return "children" in item;
}

/** Repère utilisé par le tutoriel : 'User management' -> 'menu-user-management' */
const tourId = (label: string) => `menu-${label.toLowerCase().replace(/\s+/g, '-')}`;

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggleMenu = (index: number) => {
        setOpenIndex(prev => (prev === index ? null : index));
    };

    // add dynamically the idTenant
    const currentTenant = useTenantStore((state) => state.tenant);

    const resolveTo = (item: Item) => {
        if (item.label === 'Settings' && currentTenant?.idTenant) {
            return `/dashboard/tenant/${currentTenant.idTenant}`;
        }
        return item.to;
    };

    return (
        <ul className="menu-inner py-1">
            {menuItems.map((item, index) => {
                if (isMenuItem(item)) {
                    const isOpen = openIndex === index;
                    return (
                        <li key={item.label} data-tour={tourId(item.label)} className={`menu-item my-0 ${isOpen ? 'active open' : ''}`}>
                            <a className="menu-link py-2 menu-toggle" onClick={() => toggleMenu(index)}>
                                <i className={`menu-icon tf-icons bx ${item.icon}`} />
                                <div data-i18n={item.label} className="fw-semibold">{item.label}</div>
                            </a>
                            <ul className="menu-sub">
                                {item.children.map(child => (
                                    <li className="menu-item my-0" key={child.label}>
                                    <Link to={child.to} className="menu-link py-1" onClick={onNavigate}>
                                        <div data-i18n={child.label}>{child.label}</div>
                                    </Link>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    );
                }
                else {
                    return (
                        <li key={item.label} data-tour={tourId(item.label)} className="menu-item my-0 ">
                            <Link to={resolveTo(item)} className="menu-link py-2" onClick={onNavigate}>
                                <i className={`menu-icon tf-icons bx ${item.icon}`} />
                                <div data-i18n={item.label} className="fw-semibold">{item.label}</div>
                                {item.label === 'Security' && (
                                    <span className="small badge rounded-pill bg-success ms-auto">
                                        Soon
                                    </span>
                                )}
                            </Link>
                        </li>
                    )
                }
            })}
        </ul>
    );
}