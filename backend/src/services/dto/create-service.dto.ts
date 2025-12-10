import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  name: string; // Nama Poli wajib ada dan string

  @IsString()
  @IsOptional()
  description?: string; // Deskripsi boleh kosong

  @IsBoolean()
  @IsOptional()
  isActive?: boolean; // Boleh diisi true/false, kalau kosong defaultnya true (di entity)
}