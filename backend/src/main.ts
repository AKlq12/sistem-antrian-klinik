import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  // Hanya tampilkan level log penting (error, warn, log)
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'], 
  });

  app.enableCors();

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // UBAH DISINI: Ganti 4000 jadi 3000
  const port = process.env.PORT ?? 3000; 
  
  // 0.0.0.0 ini sudah BENAR (jangan dihapus)
  await app.listen(port, '0.0.0.0'); 
  
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();