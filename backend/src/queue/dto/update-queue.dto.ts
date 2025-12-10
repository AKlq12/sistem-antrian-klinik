import { IsEnum, IsNotEmpty } from 'class-validator';
import { QueueStatus } from '../entities/queue.entity';

export class UpdateQueueStatusDto {
  @IsNotEmpty()
  @IsEnum(QueueStatus)
  status: QueueStatus; // Hanya boleh: 'Waiting', 'Calling', 'Completed', 'Skipped'
}