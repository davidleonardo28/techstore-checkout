import { IsString, IsEmail, Length, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(2, 120)
  @ApiProperty({ example: 'David Barrera' })
  fullName!: string;

  @IsEmail()
  @MaxLength(120)
  @ApiProperty({ example: 'David@Prueba.com' })
  email!: string;

  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  @ApiProperty({ example: '3001234567' })
  phoneNumber!: string;
}
