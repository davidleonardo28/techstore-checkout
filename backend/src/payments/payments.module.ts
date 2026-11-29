import { Module } from '@nestjs/common';
import { PaymentGateway } from './domain/payment.gateway';
import { WompiPaymentGateway } from './infrastructure/wom-payment.gateway';
import { PaymentsController } from './infrastructure/payments.controller';

@Module({
  controllers: [PaymentsController],
  providers: [
    {
      provide: PaymentGateway,
      useClass: WompiPaymentGateway,
    },
  ],
  exports: [PaymentGateway],
})
export class PaymentsModule {}
