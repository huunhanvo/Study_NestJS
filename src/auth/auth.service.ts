import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const { ten_dang_nhap, mat_khau, device_id } = loginDto;

    // Tìm user theo username
    const user = await this.usersService.findByUsername(ten_dang_nhap);

    if (!user) {
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng | INVALID_CREDENTIALS');
    }

    // Kiểm tra mật khẩu
    const isPasswordValid = await this.usersService.comparePassword(mat_khau, user.mat_khau);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng | INVALID_CREDENTIALS');
    }

    // Kiểm tra trạng thái user
    if (user.trang_thai === 0) {
      throw new UnauthorizedException('Tài khoản đã bị vô hiệu hóa | ACCOUNT_DISABLED');
    }

    // Tạo payload cho JWT
    const payload = {
      sub: user.id,
      ten_dang_nhap: user.ten_dang_nhap,
      vai_tro: user.vai_tro,
      device_id,
    };

    // Tạo access token
    const accessToken = this.jwtService.sign(payload);

    // Tính ngày hết hạn
    const expiresIn = new Date();
    const jwtExpiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '60m';
    const minutes = parseInt(jwtExpiresIn.replace('m', ''));
    expiresIn.setMinutes(expiresIn.getMinutes() + minutes);

    // Lưu token vào bảng nguoi_dung_thiet_bi
    await this.usersService.saveUserDevice(user.id, device_id, accessToken, expiresIn);

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: jwtExpiresIn,
      user: {
        id: user.id,
        ten_dang_nhap: user.ten_dang_nhap,
        email: user.email,
        ho_ten: user.ho_ten,
        vai_tro: user.vai_tro,
      },
    };
  }

  async logout(userId: number, deviceId: string): Promise<void> {
    await this.usersService.removeUserDevice(userId, deviceId);
  }

  async validateToken(userId: number, deviceId: string, token: string): Promise<boolean> {
    return this.usersService.validateUserDevice(userId, deviceId, token);
  }
}
