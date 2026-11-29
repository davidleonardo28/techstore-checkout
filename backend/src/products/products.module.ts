import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './infrastructure/product.entity';
import { ProductRepository } from './domain/product.repository';
import { TypeOrmProductRepository } from './infrastructure/typeorm-product.repository';
import { ProductsService } from './application/products.service';
import { ProductsController } from './infrastructure/products.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity])],
  controllers: [ProductsController],
  providers: [
    {
      provide: ProductRepository,
      useClass: TypeOrmProductRepository,
    },
    {
      provide: ProductsService,
      useFactory: (repository: ProductRepository) =>
        new ProductsService(repository),
      inject: [ProductRepository],
    },
  ],
  exports: [ProductsService],
})
export class ProductsModule {}
