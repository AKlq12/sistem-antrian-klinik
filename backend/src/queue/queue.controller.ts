import { Controller, Get, Post, Body, Patch, Param, ParseIntPipe } from '@nestjs/common'; // <--- Update Import
import { QueueService } from './queue.service';
import { CreateQueueDto } from './dto/create-queue.dto';
import { UpdateQueueStatusDto } from './dto/update-queue.dto'; // <--- Tambah Import DTO Baru

@Controller('queues')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post()
  create(@Body() createQueueDto: CreateQueueDto) {
    return this.queueService.create(createQueueDto);
  }

  @Get()
  findAll() {
    return this.queueService.findAll();
  }

  // === TAMBAHAN BARU: ENDPOINT UPDATE STATUS ===
  @Patch(':id/status') // URL: /queues/1/status
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateQueueStatusDto,
  ) {
    return this.queueService.updateStatus(id, updateDto.status);
  }
}