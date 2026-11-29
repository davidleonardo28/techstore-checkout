import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ProductsService } from '../application/products.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    if (id < 1 || id > 2147483647) {
      throw new BadRequestException('Invalid product id');
    }

    const product = await this.productsService.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  @Get(':id/stock')
  async findStock(@Param('id', ParseIntPipe) id: number) {
    const product = await this.findById(id);

    return {
      productId: product.id,
      stock: product.stock,
    };
  }
}
