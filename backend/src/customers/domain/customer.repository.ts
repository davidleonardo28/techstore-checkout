import { Customer } from './customer';

export abstract class CustomerRepository {
  abstract create(customer: Customer): Promise<string>;
}
