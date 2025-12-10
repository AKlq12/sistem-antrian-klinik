import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) { 
  constructor() {
    const keycloakUrl = 'http://keycloak:8080/realms/KlinikAntrian'; 

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true, rateLimit: true, jwksRequestsPerMinute: 5,
        jwksUri: `${keycloakUrl}/protocol/openid-connect/certs`,
      }),
      issuer: `${keycloakUrl}`,
      algorithms: ['RS256'],
    });
  }

  async validate(payload: any) {
    const roles = payload.realm_access?.roles || [];
    return { userId: payload.sub, username: payload.preferred_username, roles: roles };
  }
}