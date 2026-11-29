import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Headers,
  ParseUUIDPipe,
  NotFoundException,
  ConflictException,
  UnauthorizedException,
  HttpCode,
  BadGatewayException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { TransactionsService } from '../application/transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PayTransactionDto } from './dto/pay-transaction.dto';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';

@ApiTags('Transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  async create(@Body() dto: CreateTransactionDto) {
    const result = await this.transactionsService.create(dto);

    if (!result.ok) {
      if (result.reason === 'NO_STOCK') {
        throw new ConflictException('Product out of stock');
      }

      if (result.reason === 'PRODUCT_NOT_FOUND') {
        throw new NotFoundException('Product not found');
      }

      throw new NotFoundException('Customer not found');
    }

    return {
      ...result.transaction,
      accessToken: result.accessToken,
    };
  }

  @ApiSecurity('checkout-token')
  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-checkout-token') token?: string,
  ) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      throw new UnauthorizedException('Invalid checkout token');
    }

    const transaction = await this.transactionsService.findById(id, token);

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  //Procesar de pago
  @ApiSecurity('checkout-token')
  @Post(':id/pay')
  @HttpCode(200)
  async pay(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PayTransactionDto,
    @Headers('x-checkout-token') token?: string,
  ) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      throw new UnauthorizedException('Invalid checkout token');
    }
    const result = await this.transactionsService.pay(id, token, dto);

    if (
      result.status === 'ALREADY_STARTED' &&
      result.transaction.status === 'PENDING' &&
      !result.transaction.providerTransactionId
    ) {
      throw new ConflictException('Payment result is still unconfirmed');
    }

    if ('transaction' in result) {
      return result.transaction;
    }

    if (result.status === 'NOT_FOUND') {
      throw new NotFoundException('Transaction not found');
    }

    if (result.status === 'NO_STOCK') {
      throw new ConflictException('Product out of stock');
    }

    if (result.status === 'VALIDATION_ERROR') {
      throw new UnprocessableEntityException('Payment validation failed');
    }

    throw new BadGatewayException('Payment result could not be confirmed');
  }

  //Consultar Entrega
  @ApiSecurity('checkout-token')
  @Get(':id/delivery')
  async findDelivery(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-checkout-token') token?: string,
  ) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      throw new UnauthorizedException('Invalid checkout token');
    }

    const delivery = await this.transactionsService.findDelivery(id, token);

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    return delivery;
  }
}
