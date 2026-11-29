import { Controller, Get, BadGatewayException } from '@nestjs/common';
import { PaymentGateway } from '../domain/payment.gateway';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly gateway: PaymentGateway) {}

  @Get('acceptance')
  async getAcceptance() {
    try {
      return await this.gateway.getAcceptance();
    } catch {
      throw new BadGatewayException(
        'Could not retrieve payment acceptance terms',
      );
    }
  }
}
