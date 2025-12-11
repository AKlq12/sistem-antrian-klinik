// src/users/users.service.ts

import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { ConfigService } from '@nestjs/config';
import KcAdminClient from '@keycloak/keycloak-admin-client';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class UsersService {
  private kcAdminClient: KcAdminClient;
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private configService: ConfigService,
    private logsService: LogsService, 
  ) {
    const envUrl = this.configService.get<string>('KEYCLOAK_URL');
    const envRealm = this.configService.get<string>('KEYCLOAK_REALM');

    this.kcAdminClient = new KcAdminClient({
      baseUrl: envUrl ?? '',
      realmName: envRealm ?? '',
    });
  }

  private async authKeycloak() {
    await this.kcAdminClient.auth({
      grantType: 'client_credentials',
      clientId: this.configService.get<string>('KEYCLOAK_CLIENT_ID') ?? '',
      clientSecret: this.configService.get<string>('KEYCLOAK_CLIENT_SECRET') ?? '',
    });
  }

  async create(createUserDto: CreateUserDto) {
    const { username, email, password, fullName, role } = createUserDto;
    let keycloakId = '';

    // --- LANGKAH 1: AUTH & CREATE USER ---
    try {
      this.logger.log(`[1] Start Auth & Create User: ${username}`);
      await this.authKeycloak();

      const createdUser = await this.kcAdminClient.users.create({
        username: username,
        email: email,
        enabled: true,
        emailVerified: true,
        firstName: fullName, 
        credentials: [{ type: 'password', value: password, temporary: false }],
      });
      
      keycloakId = createdUser.id;
      this.logger.log(`[1] User Created Sukses. ID: ${keycloakId}`);

    } catch (error: any) {
      if (error.response?.status === 409) {
          throw new HttpException('Username atau Email sudah terdaftar!', HttpStatus.CONFLICT);
      }
      throw new HttpException('Gagal membuat user di Keycloak', HttpStatus.BAD_REQUEST);
    }

    // --- LANGKAH 2: ASSIGN CLIENT ROLE (DEBUG VERSION) ---
    try {
      if (keycloakId) {
          // A. Ambil Target Client ID (klinik-queue-app)
          const targetClientId = this.configService.get<string>('KEYCLOAK_TARGET_CLIENT_ID');
          this.logger.log(`[2] Mencari Client Target: '${targetClientId}'`);
          
          // B. Cari UUID Client
          const clients = await this.kcAdminClient.clients.find({ clientId: targetClientId });
          
          if (!clients || clients.length === 0) {
             this.logger.error(`[ERROR] Client '${targetClientId}' TIDAK DITEMUKAN. Cek .env atau Izin Service Account (view-clients).`);
             throw new Error(`Client not found`);
          }

          const targetClientUUID = clients[0].id!;
          this.logger.log(`[2] Client UUID Ditemukan: ${targetClientUUID}`);

          // C. Cari Role Langsung (Harus Sama Persis)
          this.logger.log(`[2] Mencari Role '${role}' di dalam Client...`);
          
          try {
            // Gunakan findRole (bukan list) untuk akurasi
            // PERHATIAN: Keycloak Role Name itu Case Sensitive untuk search ini
            let roleObj = await this.kcAdminClient.clients.findRole({
                id: targetClientUUID,
                roleName: role 
            });

            // Jika tidak ketemu langsung, coba cari manual (fallback case insensitive)
            if (!roleObj) {
                this.logger.warn(`[WARN] Role '${role}' tidak ketemu langsung. Mencoba cari manual...`);
                const allRoles = await this.kcAdminClient.clients.listRoles({ id: targetClientUUID });
                roleObj = allRoles.find(r => r.name?.toLowerCase() === role.toLowerCase()) as any;
            }

            if (roleObj) {
                this.logger.log(`[2] Role Ditemukan: ${roleObj.name} (ID: ${roleObj.id})`);
                
                // D. Eksekusi Mapping
                await this.kcAdminClient.users.addClientRoleMappings({
                    id: keycloakId,             // ID User
                    clientUniqueId: targetClientUUID, // UUID Client (Bukan nama string)
                    roles: [{ 
                        id: roleObj.id!, 
                        name: roleObj.name! 
                    }],
                });
                
                this.logger.log(`[SUCCESS] Role '${roleObj.name}' BERHASIL masuk ke user!`);
            } else {
                this.logger.error(`[ERROR] Role '${role}' BENAR-BENAR TIDAK ADA di client ${targetClientId}.`);
                this.logger.error(`[TIP] Buka Keycloak -> Clients -> ${targetClientId} -> Roles. Pastikan role dibuat disitu.`);
            }

          } catch (e: any) {
             this.logger.error(`[ERROR FIND ROLE] ${e.message}`);
             // Coba fallback terakhir: Role name mungkin beda casing
             this.logger.warn("Pastikan nama role di Keycloak sama persis (Besar/Kecil huruf).");
          }
      }
    } catch (error: any) {
       this.logger.error(`[ERROR STEP 2] Gagal Assign Role: ${error.message}`);
    }

    // --- LANGKAH 3: SIMPAN KE DB LOKAL ---
    try {
      const newUser = this.userRepository.create({
        keycloakId: keycloakId,
        username,
        email,
        fullName,
        role,
      });
      const saved = await this.userRepository.save(newUser);
      await this.logsService.createLog(username, 'ACCOUNT_CREATED', `Role: ${role}`);
      return saved;
    } catch (error: any) {
       this.logger.error(`[ERROR STEP 3] DB Lokal: ${error.message}`);
       throw new HttpException('Gagal simpan DB', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findAll() {
    return this.userRepository.find();
  }

  async findOne(username: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { username } });
  }
}