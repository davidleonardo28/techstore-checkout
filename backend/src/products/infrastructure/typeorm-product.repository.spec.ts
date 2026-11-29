import { Repository } from 'typeorm';
import { ProductEntity } from './product.entity';
import { TypeOrmProductRepository } from './typeorm-product.repository';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => jest.fn(),
}));

describe('TypeOrmProductRepository', () => {
  let adapter: TypeOrmProductRepository;

  const repository = {
    find: jest.fn(),
    findOneBy: jest.fn(),
  };

  const product: ProductEntity = {
    id: 1,
    name: 'Wireless Headphones',
    description: 'Bluetooth headphones',
    priceInCents: 15990000,
    stock: 10,
    imageUrl: '/images/headphones.webp',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    adapter = new TypeOrmProductRepository(
      repository as unknown as Repository<ProductEntity>,
    );
  });

  it('should return products ordered by id', async () => {
    repository.find.mockResolvedValue([product]);

    const result = await adapter.findAll();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
    expect(repository.find).toHaveBeenCalledWith({
      order: { id: 'ASC' },
    });
  });

  it('should return an empty list', async () => {
    repository.find.mockResolvedValue([]);

    expect(await adapter.findAll()).toEqual([]);
  });

  it('should find a product and map it to domain', async () => {
    repository.findOneBy.mockResolvedValue(product);

    expect(await adapter.findById(1)).toEqual({
      id: 1,
      name: product.name,
      description: product.description,
      priceInCents: product.priceInCents,
      stock: product.stock,
      imageUrl: product.imageUrl,
    });

    expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
  });

  it('should return null when product is not found', async () => {
    repository.findOneBy.mockResolvedValue(null);

    expect(await adapter.findById(999)).toBeNull();
  });
});
