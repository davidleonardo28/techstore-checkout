import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerEntity } from './customer.entity';
import { CustomerRepository } from '../domain/customer.repository';
import { Customer } from '../domain/customer';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly repository: Repository<CustomerEntity>,
  ) {}

  async create(customer: Customer): Promise<string> {
    const entity = this.repository.create(customer);
    const saved = await this.repository.save(entity);

    return saved.id;
  }
}
