import { Repository } from 'typeorm';
import { CustomerEntity } from './customer.entity';
import { TypeOrmCustomerRepository } from './typeorm-customer.repository';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => jest.fn(),
}));

describe('TypeOrmCustomerRepository', () => {
  let adapter: TypeOrmCustomerRepository;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    adapter = new TypeOrmCustomerRepository(
      repository as unknown as Repository<CustomerEntity>,
    );
  });

  it('should save a customer and return its id', async () => {
    const customer = {
      fullName: 'Leonardo Lopez',
      email: 'Leonardo@Prueba.com',
      phoneNumber: '3001234567',
    };

    const entity = {
      ...customer,
      id: '550e8400-e29b-41d4-a716-446655440000',
    };

    repository.create.mockReturnValue(customer);
    repository.save.mockResolvedValue(entity);

    expect(await adapter.create(customer)).toBe(entity.id);
    expect(repository.create).toHaveBeenCalledWith(customer);
    expect(repository.save).toHaveBeenCalledWith(customer);
  });
});
