import { ProductsService } from './products.service';
import { ProductRepository } from '../domain/product.repository';
import { Product } from '../domain/product';

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: jest.Mocked<ProductRepository>;

  const product: Product = {
    id: 1,
    name: 'Wireless Headphones',
    description: 'Bluetooth headphones',
    priceInCents: 15990000,
    stock: 10,
    imageUrl: '/images/headphones.webp',
  };

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
    };

    service = new ProductsService(repository);
  });

  it('should return all products', async () => {
    repository.findAll.mockResolvedValue([product]);

    expect(await service.findAll()).toEqual([product]);
  });

  it('should return an empty list', async () => {
    repository.findAll.mockResolvedValue([]);

    expect(await service.findAll()).toEqual([]);
  });

  it('should return a product by id', async () => {
    repository.findById.mockResolvedValue(product);

    expect(await service.findById(1)).toEqual(product);
    expect(repository.findById).toHaveBeenCalledWith(1);
  });

  it('should return null when product does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    expect(await service.findById(999)).toBeNull();
  });
});
