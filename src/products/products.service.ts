import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class ProductsService {

  constructor(private prisma: PrismaService){}

  async create(createProductDto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: createProductDto
    });
    return product;
  }

  async findAll(paginationDto: PaginationDto) {
    const {page, limit} = paginationDto;
    const totalItems = await this.prisma.product.count({where: {available: true}});
    const lastPage =  Math.ceil(totalItems / limit!);

    return {
      metadata: {
        page: page,
        totalItems: totalItems,
        lastPage: lastPage
    },
      data: await this.prisma.product.findMany({
          take: limit,
          skip: (page! - 1) * limit!,
          where: {available: true}
      })
    }
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findFirst({
      where: {id: id, available: true}
    });

    if(!product){
      throw new RpcException({
        message: 'Product not found',
        status: HttpStatus.NOT_FOUND
      });
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    await this.findOne(id);

    const {id: __, ...data} = updateProductDto;

    return await this.prisma.product.update({
      where: {
        id: id,
        available: true
      },
      data: data
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return await this.prisma.product.update({
      where: {id: id},
      data: {available: false}
    });

  }
}
