import { IsString, IsEmail, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(4)
  @MaxLength(50)
  ten_dang_nhap: string;

  @IsString()
  @MinLength(6)
  @MaxLength(50)
  mat_khau: string;

  @IsString()
  device_id: string;
}
