import {
  IsInt,
  IsUUID,
  IsString,
  Min,
  Max,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateTransactionDto {
  @IsInt()
  @Min(1)
  @Max(3243243242343)
  productId!: number;

  @IsUUID()
  customerId!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(150)
  deliveryAddress!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  deliveryCity!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  deliveryDepartment!: string;
}
