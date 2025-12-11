import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core'; // <--- WAJIB ADA
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from './public.decorator'; // <--- WAJIB ADA

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // 1. Cek apakah ada label @Public di route tujuan
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 2. Jika ada label Public, IZINKAN MASUK (Bypass token)
    if (isPublic) {
      return true;
    }

    // 3. Jika tidak, jalankan prosedur cek token biasa
    return super.canActivate(context);
  }
}