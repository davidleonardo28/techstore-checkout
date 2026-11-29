import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './product.entity';
import { ProductRepository } from '../domain/product.repository';
import { Product } from '../domain/product';

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly repository: Repository<ProductEntity>,
  ) {}

  async findAll(): Promise<Product[]> {
    const products = await this.repository.find({
      order: { id: 'ASC' },
    });

    return products.map((product) => this.toDomain(product));
  }

  async findById(id: number): Promise<Product | null> {
    const product = await this.repository.findOneBy({ id });

    return product ? this.toDomain(product) : null;
  }

  private toDomain(entity: ProductEntity): Product {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      priceInCents: entity.priceInCents,
      stock: entity.stock,
      imageUrl: entity.imageUrl,
    };
  }
}
