// src/auth/roles/roles.guard.ts

import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Ambil Role yang diminta oleh Controller (misal: 'dokter')
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Jika route tidak butuh role khusus, izinkan lewat
    if (!requiredRoles) {
      return true;
    }

    // 2. Ambil User dari Request (yang sudah didecode oleh JwtAuthGuard)
    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      this.logger.error('User tidak ditemukan di request (JwtAuthGuard mungkin gagal)');
      return false;
    }

    // === DEBUGGING: LIHAT ISI TOKEN DI TERMINAL ===
    // (Akan muncul di terminal Docker Backend saat Anda klik tombol)
    // this.logger.log(`User: ${user.preferred_username || user.sub}`);
    // this.logger.log(`Realm Access: ${JSON.stringify(user.realm_access)}`);
    // this.logger.log(`Resource Access: ${JSON.stringify(user.resource_access)}`);
    // ==============================================

    // 3. Gabungkan semua Role yang ditemukan (Realm + Client)
    const realmRoles = user.realm_access?.roles || [];
    
    // GANTI 'klinik-queue-app' DENGAN NAMA CLIENT ID KEYCLOAK ANDA
    const clientRoles = user.resource_access?.['klinik-queue-app']?.roles || []; 
    
    const allRoles = [...realmRoles, ...clientRoles];

    this.logger.log(`Role User Saat Ini: [${allRoles.join(', ')}]`);
    this.logger.log(`Role Yang Dibutuhkan: [${requiredRoles.join(', ')}]`);

    // 4. Cek apakah User punya SALAH SATU role yang diminta
    const hasRole = requiredRoles.some((role) => allRoles.includes(role));
    
    if (!hasRole) {
      this.logger.warn(`AKSES DITOLAK: User tidak punya role yang sesuai.`);
    }

    return hasRole;
  }
}