import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PayTransactionDto {
  @ApiProperty({ example: 'tok_example' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  cardToken!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  @Max(36)
  installments!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  acceptanceToken!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  personalAuthToken!: string;
}
