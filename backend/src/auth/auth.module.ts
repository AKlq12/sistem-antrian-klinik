// src/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config'; // <--- WAJIB DITAMBAHKAN
import { JwtStrategy } from './jwt/jwt.strategy'; 
import { RolesGuard } from './roles/roles.guard';

@Module({
  imports: [
    // Import ConfigModule agar JwtStrategy bisa baca .env
    ConfigModule, 
    
    // Registrasi Passport dengan default strategy JWT
    PassportModule.register({ defaultStrategy: 'jwt' }), 
  ],
  providers: [JwtStrategy, RolesGuard], 
  exports: [PassportModule, JwtStrategy, RolesGuard],
})
export class AuthModule {}