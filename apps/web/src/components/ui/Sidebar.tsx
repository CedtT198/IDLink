import { useTenantStore } from '@/store/tenant-store';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface Item {
    label: string;
    icon: string;
    to: string;
}

interface MenuItem {
    label: string;
    icon: string;
    children: { label: string; to: string }[];
}

type MenuEntry = Item | MenuItem;

const menuItems: MenuEntry[] = [
    {
        label: 'Applications',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/app.png',
        to: 'applications'
    },
    {
        label: 'User management',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/users.png',
        children: [
            { label: 'Users', to: 'users' },
            { label: 'Roles', to: 'roles' },
        ],
    },
    {
        label: 'Authentication',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/auth.png',
        children: [
            { label: 'External provider', to: 'external-providers' },
        ],
    },
    {
        label: 'End-User Design',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/design.png',
        children: [
            { label: 'Login page', to: 'end-user-login/overview' },
            { label: 'Email template', to: 'email-template' },
        ],
    },
    {
        label: 'Security',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/security.png',
        to: 'security'
    },
    {
        label: 'Logs',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/logs.png',
        to: 'logs'
    },
    {
        label: 'Settings',
        icon: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/settings.png',
        to: '/dashboard/tenant'
    },
];

function isMenuItem(item: MenuEntry): item is MenuItem {
    return "children" in item;
}

export default function Sidebar() {
    const IMG_SIDEBAR_HEIGHT = 25;
    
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
                        <li key={item.label} className={`menu-item my-0 ${isOpen ? 'active open' : ''}`}>
                            <a className="menu-link py-2 menu-toggle" onClick={() => toggleMenu(index)}>
                                <img src={item.icon} alt="" className="me-2" height={IMG_SIDEBAR_HEIGHT} />
                                <div data-i18n={item.label} className="fw-semibold">{item.label}</div>
                            </a>
                            <ul className="menu-sub">
                                {item.children.map(child => (
                                    <li className="menu-item my-0" key={child.label}>
                                    <Link to={child.to} className="menu-link py-1">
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
                        <li key={item.label} className="menu-item my-0 ">
                            <Link to={resolveTo(item)} className="menu-link py-2">
                                <img src={item.icon} alt="" className="me-2" height={IMG_SIDEBAR_HEIGHT} />
                                <div data-i18n={item.label} className="fw-semibold">{item.label}</div>
                            </Link>
                        </li>
                    )
                }
            })}
        </ul>
    );
}