import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { UsersService } from '../../users/users.service';

export interface JwtPayload {
  sub: number;
  ten_dang_nhap: string;
  vai_tro: string;
  device_id: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
      passReqToCallback: true, // Để lấy được request object
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    if (!payload) {
      throw new UnauthorizedException('Token không hợp lệ | INVALID_TOKEN');
    }

    // Lấy device_id từ header
    const deviceId = req.headers['device_id'] as string;
    if (!deviceId) {
      throw new UnauthorizedException('Device ID không được cung cấp | DEVICE_ID_REQUIRED');
    }

    // Lấy token từ header
    const authHeader = req.headers.authorization;
    const token = authHeader?.substring(7); // Bỏ "Bearer "

    if (!token) {
      throw new UnauthorizedException('Token không hợp lệ | INVALID_TOKEN');
    }

    // Kiểm tra token có tồn tại trong database không (kiểm tra đã logout chưa)
    const isValidInDb = await this.usersService.validateUserDevice(payload.sub, deviceId, token);

    if (!isValidInDb) {
      throw new UnauthorizedException('Token đã hết hạn hoặc đã logout | TOKEN_EXPIRED_OR_LOGGED_OUT');
    }

    return {
      userId: payload.sub,
      ten_dang_nhap: payload.ten_dang_nhap,
      vai_tro: payload.vai_tro,
      device_id: deviceId,
    };
  }
}
