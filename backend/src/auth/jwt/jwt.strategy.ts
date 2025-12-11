import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(config: ConfigService) {
    // Ambil Public Key dari Environment Variable
    // Pastikan di docker-compose.yml/env sudah ada KEYCLOAK_PUBLIC_KEY
    const publicKey = config.get<string>('KEYCLOAK_PUBLIC_KEY');

    if (!publicKey) {
      throw new Error('KEYCLOAK_PUBLIC_KEY belum disetting di .env!');
    }

    // Format Public Key untuk PEM (Wajib ada header dan footer)
    // Jika di env sudah satu baris, kita rapikan di sini
    const pemPublicKey = `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`;

    super({
      // 1. Cara ambil token: Dari Header Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // 2. Jangan abaikan jika token expired
      ignoreExpiration: false,
      
      // 3. Kunci untuk memverifikasi tanda tangan (PENTING!)
      secretOrKey: pemPublicKey,
      
      // 4. Algoritma yang dipakai Keycloak biasanya RS256
      algorithms: ['RS256'],
    });
  }

  // Fungsi ini terpanggil jika Token VALID
  async validate(payload: any) {
    this.logger.log(`Token Valid! User: ${payload.preferred_username}`);
    
    // Kita kembalikan objek user yang akan ditempel ke Request
    // Objek ini nanti bisa diakses di Controller lewat req.user
    return { 
      userId: payload.sub, 
      username: payload.preferred_username,
      email: payload.email,
      
      // PENTING: Masukkan Role agar RolesGuard bisa membacanya
      realm_access: payload.realm_access,
      resource_access: payload.resource_access 
    };
  }
}