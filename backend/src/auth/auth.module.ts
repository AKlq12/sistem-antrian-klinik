// src/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt/jwt.strategy'; // Pastikan path benar!
import { RolesGuard } from './roles/roles.guard';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }), 
  ],
  providers: [JwtStrategy, RolesGuard], 
  exports: [PassportModule, JwtStrategy, RolesGuard],
})
export class AuthModule {}