import { Body, Controller, Post } from '@nestjs/common';
import { CustomersService } from '../application/customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  async create(@Body() dto: CreateCustomerDto) {
    const customerId = await this.customersService.create(dto);

    return { customerId };
  }
}
