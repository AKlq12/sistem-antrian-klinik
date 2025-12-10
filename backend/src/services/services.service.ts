// src/services/services.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceEntity } from './entities/service.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  constructor(
    // Inject ServiceEntity Repository dari TypeORM
    @InjectRepository(ServiceEntity) 
    private servicesRepository: Repository<ServiceEntity>,
  ) {}

  // 1. CREATE
  async create(createServiceDto: CreateServiceDto): Promise<ServiceEntity> {
    const newService = this.servicesRepository.create(createServiceDto);
    return this.servicesRepository.save(newService);
  }

  // 2. READ ALL (Filter berdasarkan status aktif)
  findAll(isActive: boolean = true): Promise<ServiceEntity[]> {
    return this.servicesRepository.find({ where: { isActive } });
  }

  // 3. READ ONE
  async findOne(id: number): Promise<ServiceEntity> {
    const service = await this.servicesRepository.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }
    return service;
  }

  // 4. UPDATE (Mengubah nama atau status isActive)
  async update(id: number, updateServiceDto: UpdateServiceDto): Promise<ServiceEntity> {
    await this.servicesRepository.update(id, updateServiceDto);
    return this.findOne(id);
  }
}