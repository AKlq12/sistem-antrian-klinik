import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards } from '@nestjs/common';
import { QueueService } from './queue.service';
import { CreateQueueDto } from './dto/create-queue.dto';

// --- SECURITY IMPORTS (Gunakan Custom Guard Kita) ---
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles/roles.guard';
import { Roles } from '../auth/roles/roles.decorator';
import { Public } from '../auth/public.decorator';

@Controller('queues')
@UseGuards(JwtAuthGuard, RolesGuard) // Gunakan Satpam Pintar
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  // 1. BUAT ANTRIAN (Public - Kiosk)
  @Public()
  @Post()
  create(@Body() createQueueDto: CreateQueueDto) {
    return this.queueService.create(createQueueDto);
  }

  // 2. AMBIL SEMUA (Public - TV)
  @Public()
  @Get()
  findAll() {
    return this.queueService.findAll();
  }

  // 3. UPDATE STATUS (Dokter/Admin)
  // URL: PATCH /queues/1 (Sesuai request frontend)
  @Patch(':id') 
  @Roles('admin', 'dokter', 'manager') 
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: { status: string }, // Terima partial object
  ) {
    return this.queueService.update(id, updateDto.status);
  }

  // 4. RESET / DELETE ALL (Admin)
  @Delete()
  @Roles('admin')
  removeAll() {
    return this.queueService.removeAll();
  }
}