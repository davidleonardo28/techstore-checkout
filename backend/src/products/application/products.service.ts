import { ProductRepository } from '../domain/product.repository';

export class ProductsService {
  constructor(private readonly productRepository: ProductRepository) {}

  findAll() {
    return this.productRepository.findAll();
  }

  findById(id: number) {
    return this.productRepository.findById(id);
  }
}
