import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; 
import { ConfigModule, ConfigService } from '@nestjs/config'; 
import { PrometheusModule } from '@willsoto/nestjs-prometheus'; 

// Keycloak
import { KeycloakConnectModule, TokenValidation } from 'nest-keycloak-connect';

// Entities
import { UserEntity } from './users/entities/user.entity'; 
import { ServiceEntity } from './services/entities/service.entity';
import { QueueEntity } from './queue/entities/queue.entity';
import { LogEntity } from './logs/log.entity'; // <--- TAMBAHAN ENTITY LOG

// Modules
import { AuthModule } from './auth/auth.module'; 
import { ServicesModule } from './services/services.module'; 
import { QueueModule } from './queue/queue.module'; 
import { UsersModule } from './users/users.module';
import { LogsModule } from './logs/logs.module'; // <--- TAMBAHAN MODULE LOG

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrometheusModule.register(), 

    KeycloakConnectModule.registerAsync({
      useFactory: async (config: ConfigService) => ({
        authServerUrl: config.get<string>('KEYCLOAK_URL') ?? '',
        realm: config.get<string>('KEYCLOAK_REALM') ?? '',
        clientId: config.get<string>('KEYCLOAK_CLIENT_ID') ?? '',
        secret: config.get<string>('KEYCLOAK_CLIENT_SECRET') ?? '',
        tokenValidation: TokenValidation.OFFLINE,
        verifyTokenAudience: false,  
        validateIssuer: false,
      }),
      inject: [ConfigService],
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'db', 
      port: 5432,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      // Masukkan LogEntity ke sini agar tabel terbuat
      entities: [UserEntity, ServiceEntity, QueueEntity, LogEntity], 
      synchronize: true, 
      autoLoadEntities: true,
    }),

    AuthModule,
    ServicesModule,
    QueueModule,
    UsersModule, 
    LogsModule, // Pastikan LogsModule terdaftar
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}