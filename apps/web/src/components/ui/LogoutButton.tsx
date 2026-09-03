import { AXIOS_INSTANCE } from '@/api/axios-instance';
import { useAuthStore } from '@/store/auth-store';
import { useNavigate } from 'react-router-dom';

export function LogoutButton() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await AXIOS_INSTANCE.post('/auth/logout', {});
        }
         finally {
            useAuthStore.getState().logout();
            navigate('/login', { replace: true });
        }
    };

    return <button onClick={handleLogout}>Log out</button>;
}