// src/services/services.controller.ts

import { Controller, Get, Post, Body, Patch, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

// --- IMPORT SECURITY ---
import { RolesGuard } from '../auth/roles/roles.guard';
import { Roles } from '../auth/roles/roles.decorator';
import { Public } from '../auth/public.decorator'; // Import dekorator Public
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // Import Custom Guard (PENTING!)

@Controller('services')
// PENTING: Kita gunakan 'JwtAuthGuard' (bukan AuthGuard bawaan) 
// agar controller ini tahu cara membaca @Public()
@UseGuards(JwtAuthGuard, RolesGuard) 
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // ===============================================
  // CRUD Admin (Hanya Admin yang boleh Akses)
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
  // READ (Dapat Diakses Publik untuk Kiosk & TV)
  // ===============================================

  @Public() // <--- LABEL INI YANG MEMBUAT KIOSK BISA AKSES TANPA TOKEN
  @Get()
  findAll() {
    // Menampilkan poli yang aktif (parameter true)
    return this.servicesService.findAll(true); 
  }

  @Public() // <--- Detail poli juga kita buka untuk publik
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
      return this.servicesService.findOne(id);
  }
}