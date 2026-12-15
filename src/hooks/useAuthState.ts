import { useEffect, useState } from 'react';
import { getToken, onTokenChanged } from '@services/storage';

export const useAuthState = () => {
    const [token, setToken] = useState<string | null>(() => getToken());

    useEffect(() => {
        const unsubscribe = onTokenChanged(() => {
            setToken(getToken());
        });

        return unsubscribe;
    }, []);

    return {
        token,
        isAuthenticated: !!token,
    };
};