import { IsNotEmpty, IsString, IsNumber } from 'class-validator';

export class CreateQueueDto {
  @IsNotEmpty()
  @IsString()
  clientName: string; // Nama Pasien (Misal: Budi)

  @IsNotEmpty()
  @IsNumber()
  serviceId: number; // Mau ke poli mana? (Misal: 1)
}