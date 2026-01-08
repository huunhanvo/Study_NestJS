import { IsString, IsEmail, MinLength, MaxLength, IsEnum, IsOptional } from 'class-validator';
import { VAI_TRO } from '../../common/constants/enums';

export class CreateUserDto {
  @IsString()
  @MinLength(4)
  @MaxLength(50)
  ten_dang_nhap: string;

  @IsEmail()
  @MaxLength(100)
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(50)
  mat_khau: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  ho_ten: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  so_dien_thoai?: string;

  @IsOptional()
  @IsEnum(VAI_TRO)
  vai_tro?: VAI_TRO;
}
