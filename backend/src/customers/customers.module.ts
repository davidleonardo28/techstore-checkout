import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEntity } from './infrastructure/customer.entity';
import { CustomerRepository } from './domain/customer.repository';
import { TypeOrmCustomerRepository } from './infrastructure/typeorm-customer.repository';
import { CustomersService } from './application/customers.service';
import { CustomersController } from './infrastructure/customers.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity])],
  controllers: [CustomersController],
  providers: [
    {
      provide: CustomerRepository,
      useClass: TypeOrmCustomerRepository,
    },
    {
      provide: CustomersService,
      useFactory: (repository: CustomerRepository) =>
        new CustomersService(repository),
      inject: [CustomerRepository],
    },
  ],
  exports: [CustomersService],
})
export class CustomersModule {}
