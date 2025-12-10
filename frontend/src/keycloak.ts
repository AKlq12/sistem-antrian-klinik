import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://192.168.56.101:8080', // URL Keycloak
  realm: 'KlinikAntrian',             // Nama Realm kamu
  clientId: 'klinik-queue-app',       // Client ID yang kamu buat
});

export default keycloak;