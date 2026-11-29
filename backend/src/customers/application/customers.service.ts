import { CustomerRepository } from '../domain/customer.repository';
import { Customer } from '../domain/customer';

export class CustomersService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  create(customer: Customer) {
    return this.customerRepository.create({
      fullName: customer.fullName.trim(),
      email: customer.email.trim().toLowerCase(),
      phoneNumber: customer.phoneNumber.trim(),
    });
  }
}
