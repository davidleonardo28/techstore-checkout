import { Product } from './product';

export abstract class ProductRepository {
  abstract findAll(): Promise<Product[]>;

  abstract findById(id: number): Promise<Product | null>;
}
