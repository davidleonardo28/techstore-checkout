import { CustomersService } from './customers.service';
import { CustomerRepository } from '../domain/customer.repository';

describe('CustomersService', () => {
  let service: CustomersService;
  let repository: jest.Mocked<CustomerRepository>;

  const customerId = '550e8400-e29b-41d4-a716-446655440000';

  beforeEach(() => {
    repository = {
      create: jest.fn(),
    };

    service = new CustomersService(repository);
  });

  it('should create a customer', async () => {
    const customer = {
      fullName: 'David Barrera',
      email: 'david@example.com',
      phoneNumber: '3001234567',
    };

    repository.create.mockResolvedValue(customerId);

    expect(await service.create(customer)).toBe(customerId);
    expect(repository.create).toHaveBeenCalledWith(customer);
  });

  it('should normalize customer data', async () => {
    repository.create.mockResolvedValue(customerId);

    await service.create({
      fullName: ' David Barrera ',
      email: ' David@Prueba.com ',
      phoneNumber: ' 3001234567 ',
    });

    expect(repository.create).toHaveBeenCalledWith({
      fullName: 'David Barrera',
      email: 'David@Prueba.com',
      phoneNumber: '3001234567',
    });
  });

  it('should propagate repository errors', async () => {
    repository.create.mockRejectedValue(new Error('Database error'));

    await expect(
      service.create({
        fullName: 'David Barrera',
        email: 'David@Prueba.com',
        phoneNumber: '3001234567',
      }),
    ).rejects.toThrow('Database error');
  });
});
