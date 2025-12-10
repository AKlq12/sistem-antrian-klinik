// src/services/services.controller.ts

import { Controller, Get, Post, Body, Patch, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles/roles.guard';
import { Roles } from '../auth/roles/roles.decorator';

@Controller('services')
// Amankan seluruh controller dengan JWT Guard dan Role Guard
//@UseGuards(AuthGuard('jwt'), RolesGuard) 
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // ===============================================
  // CRUD Admin (Membutuhkan Role 'admin')
  // ===============================================
  
  @Post()
  @Roles('admin') // HANYA admin yang dapat membuat layanan baru
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(createServiceDto);
  }

  @Patch(':id')
  @Roles('admin') // HANYA admin yang dapat mengupdate status/nama
  update(@Param('id', ParseIntPipe) id: number, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(id, updateServiceDto);
  }
  
  // ===============================================
  // READ (Dapat Diakses Publik/Staff)
  // ===============================================

  @Get()
  // Di sini kita izinkan role 'user', 'manager', atau bahkan publik (jika kita skip guard)
  @Roles('admin', 'user', 'manager') 
  findAll() {
    return this.servicesService.findAll(true); // Hanya tampilkan yang aktif
  }

  @Get(':id')
  @Roles('admin', 'user', 'manager')
  findOne(@Param('id', ParseIntPipe) id: number) {
      return this.servicesService.findOne(id);
  }
}