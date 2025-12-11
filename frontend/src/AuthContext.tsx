// src/AuthContext.tsx

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { keycloak } from './keycloak';

interface KeycloakContextType {
    initialized: boolean;
    authenticated: boolean;
    token: string | undefined;
    roles: string[];
    username: string | undefined; // <--- INI YANG KURANG TADI
    login: () => void;
    logout: () => void;
}

const KeycloakContext = createContext<KeycloakContextType>({
    initialized: false,
    authenticated: false,
    token: undefined,
    roles: [],
    username: undefined, // Default value
    login: () => { },
    logout: () => { },
});

export const KeycloakProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const isRun = useRef(false);

    const [kcState, setKcState] = useState({
        initialized: false,
        authenticated: false,
        token: undefined as string | undefined,
        roles: [] as string[],
        username: undefined as string | undefined, // State username
    });

    useEffect(() => {
        if (isRun.current) return;
        isRun.current = true;

        console.log("Menginisialisasi Keycloak...");

        keycloak.init({
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        }).then((auth) => {
            console.log("Keycloak Init Sukses. Auth:", auth);
            
            const clientRoles = keycloak.resourceAccess && keycloak.resourceAccess['klinik-queue-app']
                ? keycloak.resourceAccess['klinik-queue-app'].roles
                : [];

            // AMBIL USERNAME DARI TOKEN
            // keycloak.tokenParsed biasanya berisi data user seperti preferred_username, email, dll
            const userName = keycloak.tokenParsed?.preferred_username;

            setKcState({
                initialized: true,
                authenticated: auth,
                token: keycloak.token,
                roles: clientRoles,
                username: userName, // Simpan ke state
            });

            if (auth) {
                setInterval(() => {
                    keycloak.updateToken(70).then((refreshed) => {
                        if (refreshed) {
                            console.log('Token refreshed');
                            setKcState(prev => ({ ...prev, token: keycloak.token }));
                        }
                    }).catch(() => {
                        console.error('Gagal refresh token');
                    });
                }, 30000);
            }
        }).catch((err) => {
            console.error("Keycloak Init Gagal:", err);
            setKcState(prev => ({ ...prev, initialized: true }));
        });

    }, []);

    const value: KeycloakContextType = {
        ...kcState,
        login: () => keycloak.login(),
        logout: () => keycloak.logout({ redirectUri: window.location.origin }),
    };

    return (
        <KeycloakContext.Provider value={value}>
            {children}
        </KeycloakContext.Provider>
    );
};

export const useKeycloak = () => {
    return useContext(KeycloakContext);
};