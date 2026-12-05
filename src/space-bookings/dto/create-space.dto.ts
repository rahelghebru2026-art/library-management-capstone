import {
  IsString,
  IsInt,
  IsOptional,
  IsBoolean,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSpaceDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsInt()
  @Min(1)
  capacity: number;

  @IsString()
  @MinLength(2)
  location: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}