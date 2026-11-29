import { CustomersController } from './customers.controller';
import { CustomersService } from '../application/customers.service';
import { CustomerRepository } from '../domain/customer.repository';

describe('CustomersController', () => {
  let controller: CustomersController;
  let repository: jest.Mocked<CustomerRepository>;

  beforeEach(() => {
    repository = {
      create: jest.fn(),
    };

    controller = new CustomersController(new CustomersService(repository));
  });

  it('should return the customer id', async () => {
    const customerId = '550e8400-e29b-41d4-a716-446655440000';

    repository.create.mockResolvedValue(customerId);

    const result = await controller.create({
      fullName: 'Leonardo Lopez',
      email: 'Leonardo@Prueba.com',
      phoneNumber: '3001234567',
    });

    expect(result).toEqual({ customerId });
  });
});
