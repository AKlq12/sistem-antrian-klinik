import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid') // Kita pakai UUID biar keren
  id: string;

  @Column({ unique: true })
  keycloakId: string; // <--- INI PENTING: ID dari Keycloak

  @Column()
  username: string;

  @Column()
  email: string;

  @Column()
  fullName: string;

  @Column()
  role: string; // 'admin', 'manager', atau 'dokter'

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}