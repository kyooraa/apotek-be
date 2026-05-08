import { IsEnum, IsString } from 'class-validator';
import { type UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @IsString()
  username!: string;

  @IsString()
  fullname!: string;

  @IsString()
  address!: string;

  @IsString()
  password!: string;
}
