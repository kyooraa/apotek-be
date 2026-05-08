import { BaseEntity } from '../../../shared/base/base.entity';
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
// src/auth/entities/user.entity.ts

export type UserRole = 'admin' | 'piket' | 'guru';

@Entity({ name: 'users', schema: 'public' })
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  username!: string;

  @Column({ name: 'full_name' })
  fullName!: string;

  @Column()
  password!: string;

  @Column()
  address!: string;
}
