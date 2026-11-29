import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionEntity } from './infrastructure/transaction.entity';
import { DeliveryEntity } from '../deliveries/infrastructure/delivery.entity';
import { TransactionRepository } from './domain/transaction.repository';
import { TypeOrmTransactionRepository } from './infrastructure/typeorm-transaction.repository';
import { TransactionsService } from './application/transactions.service';
import { TransactionsController } from './infrastructure/transactions.controller';
import { PaymentsModule } from '../payments/payments.module';
import { PaymentGateway } from '../payments/domain/payment.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionEntity, DeliveryEntity]),
    PaymentsModule,
  ],
  controllers: [TransactionsController],
  providers: [
    {
      provide: TransactionRepository,
      useClass: TypeOrmTransactionRepository,
    },
    {
      provide: TransactionsService,
      useFactory: (
        repository: TransactionRepository,
        gateway: PaymentGateway,
      ) => new TransactionsService(repository, gateway),
      inject: [TransactionRepository, PaymentGateway],
    },
  ],
})
export class TransactionsModule {}
