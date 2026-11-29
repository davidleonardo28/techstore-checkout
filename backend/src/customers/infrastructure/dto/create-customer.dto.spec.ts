import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

describe('CreateCustomerDto', () => {
  const customer = {
    fullName: 'Leonardo Lopez',
    email: 'Leonardo@Prueba.com',
    phoneNumber: '3001234567',
  };

  it('should accept valid customer data', async () => {
    const dto = plainToInstance(CreateCustomerDto, customer);

    expect(await validate(dto)).toHaveLength(0);
  });

  it('should reject an invalid email', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...customer,
      email: 'invalid-email',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('should reject an invalid phone number', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...customer,
      phoneNumber: 'abc123',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'phoneNumber')).toBe(true);
  });

  it('should reject an empty name', async () => {
    const dto = plainToInstance(CreateCustomerDto, {
      ...customer,
      fullName: '   ',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'fullName')).toBe(true);
  });
});
