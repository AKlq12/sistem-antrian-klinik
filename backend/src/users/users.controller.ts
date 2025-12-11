import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { Public } from '../auth/public.decorator'; // Import Public

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. Register User (Public - Siapapun boleh daftar)
  @Public() 
  @Post('register') // Saya ubah jadi /users/register biar lebih jelas
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // 2. Get All Users (Mungkin perlu diproteksi admin)
  @Get()
  findAll() {
    return this.usersService.findAll();
  }
}