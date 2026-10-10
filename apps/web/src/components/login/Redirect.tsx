import { useEffect } from 'react';
import LoadingScreen from '../ui/loading/LoadingScreen';

interface RedirectProps {
    to: string;
}

const Redirect = ({ to }: RedirectProps) => {
    useEffect(() => {
        window.location.href = to;
    }, [to]);

    return <LoadingScreen />;
};

export default Redirect;