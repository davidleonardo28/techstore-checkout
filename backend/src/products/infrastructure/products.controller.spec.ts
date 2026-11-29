import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from '../application/products.service';
import { ProductRepository } from '../domain/product.repository';

describe('ProductsController', () => {
  let controller: ProductsController;
  let repository: jest.Mocked<ProductRepository>;

  const product = {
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

    controller = new ProductsController(new ProductsService(repository));
  });

  it('should return all products', async () => {
    repository.findAll.mockResolvedValue([product]);

    expect(await controller.findAll()).toEqual([product]);
  });

  it('should return a product by id', async () => {
    repository.findById.mockResolvedValue(product);

    expect(await controller.findById(1)).toEqual(product);
  });

  it('should return product stock', async () => {
    repository.findById.mockResolvedValue(product);

    expect(await controller.findStock(1)).toEqual({
      productId: 1,
      stock: 10,
    });
  });

  it('should throw an error when product does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(controller.findById(999)).rejects.toThrow(NotFoundException);
  });

  it('should reject negative ids', async () => {
    await expect(controller.findById(-1)).rejects.toThrow(BadRequestException);
  });

  it('should reject ids outside integer range', async () => {
    await expect(controller.findById(2147483648)).rejects.toThrow(
      BadRequestException,
    );
  });
});
