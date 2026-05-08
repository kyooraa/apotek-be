import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { postgreConfig } from './config/database.config';
import { ProductModule } from './modules/product/product.module';

@Module({
  imports: [
    AuthModule,
    ProductModule,
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(postgreConfig),
  ],
})
export class AppModule {}
