const RETURN_KEY = 'auth_return_to';

export function goToLoginWithReturn(navigate: (arg0: string) => void, returnTo: string) {
    sessionStorage.setItem(RETURN_KEY, returnTo);
    navigate('/login');
}

export function consumeReturnTo(defaultPath = '/auth') {
    const target = sessionStorage.getItem(RETURN_KEY) || defaultPath;
    sessionStorage.removeItem(RETURN_KEY);
    return target;
}