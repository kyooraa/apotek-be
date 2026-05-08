import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async tambahProduk(dto: CreateProductDto, file: Express.Multer.File) {
    try {
      const missingFields: string[] = [];

      if (!dto.name) missingFields.push('.name');
      if (!dto.price) missingFields.push('.price');
      if (!dto.rating) missingFields.push('.rating');

      if (missingFields.length) {
        throw new BadRequestException({
          message: 'Validation error',
          error: 'Bad Request',
          data: {
            validation: missingFields.map((field) => `${field} is required`),
          },
        });
      }

      const priceNumber = Number(dto.price);
      if (Number.isNaN(priceNumber)) {
        throw new BadRequestException({
          message: 'Validation error',
          error: 'Bad Request',
          data: {
            validation: ['price must be a valid number'],
          },
        });
      }

      const produk = this.productRepository.create({
        name: dto.name,
        price: priceNumber,
        image: file.filename,
        rating: dto.rating,
      });

      const savedProduct = await this.productRepository.save(produk);
      return {
        message: 'Product created successfully',
        error: null,
        data: {
          id: savedProduct.id,
          name: savedProduct.name,
          price: savedProduct.price,
          image: savedProduct.image,
          rating: savedProduct.rating,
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

  async getAllProducts(req: any) {
    try {
      if (!req.user) {
        throw new UnauthorizedException({
          message: 'Invalid or missing token',
          error: 'Unauthorized',
          data: null,
        });
      }
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      const products = await this.productRepository.find();
      return {
        message: 'Products found successfully',
        error: null,
        data: products.map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: `${baseUrl}/${product.image}`,
          rating: product.rating,
        })),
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
}
