import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProductEntity } from '../../products/infrastructure/product.entity';
import { CustomerEntity } from '../../customers/infrastructure/customer.entity';
import { TransactionStatus } from '../domain/transaction-status';

@Entity('transactions')
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'product_id' })
  productId!: number;

  @ManyToOne(() => ProductEntity, { nullable: false })
  @JoinColumn({ name: 'product_id' })
  product!: ProductEntity;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { nullable: false })
  @JoinColumn({ name: 'customer_id' })
  customer!: CustomerEntity;

  @Column({ unique: true })
  reference!: string;

  @Column({
    name: 'provider_transaction_id',
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  providerTransactionId!: string | null;

  @Column({ name: 'product_amount' })
  productAmount!: number;

  @Column({ name: 'base_fee' })
  baseFee!: number;

  @Column({ name: 'delivery_fee' })
  deliveryFee!: number;

  @Column({ name: 'total_amount' })
  totalAmount!: number;

  @Column({ default: 'COP' })
  currency!: string;

  @Column({ type: 'varchar', default: TransactionStatus.PENDING })
  status!: TransactionStatus;

  @Column({ name: 'delivery_address' })
  deliveryAddress!: string;

  @Column({ name: 'delivery_city' })
  deliveryCity!: string;

  @Column({ name: 'delivery_department' })
  deliveryDepartment!: string;

  @Column({ name: 'stock_reserved', default: false })
  stockReserved!: boolean;

  @Column({
    name: 'payment_started_at',
    type: 'timestamp',
    nullable: true,
  })
  paymentStartedAt!: Date | null;

  @Column({ name: 'access_token_hash', length: 64 })
  accessTokenHash!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
