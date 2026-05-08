import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,
  ) {}
  async login(dto: LoginDto) {
    try {
      const missingFields: string[] = [];

      if (!dto.username) missingFields.push('Username');
      if (!dto.password) missingFields.push('Password');

      if (missingFields.length) {
        throw new BadRequestException({
          message: 'Validation error',
          error: 'Bad Request',
          data: {
            validation: missingFields.map((field) => `${field} is required`),
          },
        });
      }

      const user = await this.userRepository.findOne({
        where: { username: dto.username },
      });

      if (!user) {
        throw new UnauthorizedException({
          message: `User with username ${dto.username} not found`,
          error: 'Not Found',
          data: null,
        });
      }

      const isMatch = await bcrypt.compare(dto.password, user.password);
      if (!isMatch) {
        throw new UnauthorizedException({
          message: 'Invalid password',
          error: 'Unauthorized',
          data: null,
        });
      }

      const payload = { sub: user.id };

      return {
        message: 'Login successfully',
        error: null,
        data: {
          token: this.jwtService.sign(payload),
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException({
        message: 'Internal server error',
        error: 'Internal Server Error',
        data: null,
      });
    }
  }

  async tambahAkun(dto: CreateUserDto) {
    try {
      const missingFields: string[] = [];

      if (!dto.username) missingFields.push('username');
      if (!dto.password) missingFields.push('password');
      if (!dto.fullname) missingFields.push('fullname');
      if (!dto.address) missingFields.push('address');

      if (missingFields.length) {
        throw new BadRequestException({
          message: 'Validation error',
          error: 'Bad Request',
          data: {
            validation: missingFields.map((field) => `${field} is required`),
          },
        });
      }

      const existingUser = await this.userRepository.findOne({
        where: { username: dto.username },
      });

      if (existingUser) {
        throw new ConflictException({
          message: `Username ${dto.username} already exists`,
          error: 'Bad Request',
          data: null,
        });
      }

      const saltRounds = 10;

      const hashedPassword = await bcrypt.hash(dto.password, saltRounds);

      const user = this.userRepository.create({
        fullName: dto.fullname,
        password: hashedPassword,
        address: dto.address,
        username: dto.username,
      });

      const savedUser = await this.userRepository.save(user);

      return {
        message: 'User registered successfully',
        error: null,
        data: {
          token: this.jwtService.sign({ sub: savedUser.id }),
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException({
        message: 'Internal server error',
        error: 'Internal Server Error',
        data: null,
      });
    }
  }

  async getProfile(user: any) {
    try {
      console.log('User from request:', user);
      if (!user) {
        console.log('No user found in request');
        throw new UnauthorizedException({
          message: 'Invalid or missing token',
          error: 'Unauthorized',
          data: null,
        });
      }

      const isUserExist = await this.userRepository.findOne({
        where: { id: user.id },
      });

      if (!isUserExist) {
        throw new UnauthorizedException({
          message: 'User not found',
          error: 'Unauthorized',
          data: null,
        });
      }

      return {
        message: `User with id ${isUserExist.id} found successfully`,
        error: null,
        data: {
          id: isUserExist.id,
          username: isUserExist.username,
          fullname: isUserExist.fullName,
          address: isUserExist.address,
        },
      };
    } catch (error) {
      console.log('Error:', error);

      if (error instanceof HttpException) {
        throw error;
      }

      console.log('Error:', error);

      throw new InternalServerErrorException({
        message: 'Internal server error: ' + error,
        error: 'Internal Server Error',
        data: null,
      });
    }
  }
}
