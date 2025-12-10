// src/services/dto/update-service.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceDto } from './create-service.dto';
import { IsOptional, IsBoolean } from 'class-validator';

// Mewarisi properti dari CreateServiceDto, tetapi menjadikannya opsional
export class UpdateServiceDto extends PartialType(CreateServiceDto) {
    @IsOptional()
    @IsBoolean()
    isActive?: boolean; // Status untuk mengaktifkan/menonaktifkan layanan
}