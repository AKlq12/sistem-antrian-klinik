// src/keycloak.ts (Disesuaikan untuk menggunakan Environment Variables dan Named Export)

import Keycloak from 'keycloak-js';

// Pastikan variabel environment diawali VITE_
const keycloakConfig = {
    // Menggunakan variabel lingkungan agar IP mudah diubah
    url: import.meta.env.VITE_KEYCLOAK_URL, 
    realm: import.meta.env.VITE_KEYCLOAK_REALM, 
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID, 
};

// Ekspor instance Keycloak menggunakan NAMED EXPORT (export const)
export const keycloak = new Keycloak(keycloakConfig);