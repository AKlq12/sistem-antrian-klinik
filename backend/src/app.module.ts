// src/app.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; 
import { ConfigModule } from '@nestjs/config';
import { PrometheusModule } from '@willsoto/nestjs-prometheus'; // <--- 1. Import Library Prometheus

// Import Entitas secara eksplisit
import { UserEntity } from './auth/entities/user.entity';
import { ServiceEntity } from './services/entities/service.entity';
import { QueueEntity } from './queue/entities/queue.entity';

import { AuthModule } from './auth/auth.module'; 
import { ServicesModule } from './services/services.module'; 
import { QueueModule } from './queue/queue.module'; 

@Module({
  imports: [
    // 1. Load Environment Variables
    ConfigModule.forRoot({
      isGlobal: true, // Agar .env bisa dibaca di seluruh module
    }),

    // 2. Aktifkan Module Prometheus Global (Monitoring)
    // Ini akan otomatis membuat endpoint /metrics di port backend
    PrometheusModule.register(), 

    // 3. Koneksi Database
    TypeOrmModule.forRoot({
      type: 'postgres',
      // 'db' merujuk pada nama service di docker-compose.yml
      // Menggunakan process.env.POSTGRES_HOST jika ada (dari docker), fallback ke 'db'
      host: process.env.POSTGRES_HOST || 'db', 
      port: 5432,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      
      // Load Entitas
      entities: [UserEntity, ServiceEntity, QueueEntity],
      
      // PENTING: synchronize: true hanya untuk DEVELOPMENT agar tabel dibuat otomatis.
      // Ubah ke false jika sudah production atau pakai migration.
      synchronize: true, 
      
      autoLoadEntities: true,
    }),

    // 4. Module Aplikasi
    AuthModule,
    ServicesModule,
    QueueModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}