// src/services/services.module.ts

import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceEntity } from './entities/service.entity';

@Module({
  // Mendaftarkan entitas ServiceEntity
  imports: [TypeOrmModule.forFeature([ServiceEntity])], 
  controllers: [ServicesController],
  providers: [ServicesService],
  // Export Service agar bisa digunakan di modul lain (misal: QueueModule)
  exports: [ServicesService, TypeOrmModule], 
})
export class ServicesModule {}