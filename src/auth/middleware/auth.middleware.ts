import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      const deviceId = req.headers['device_id'] as string;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedException('Token không hợp lệ | INVALID_TOKEN');
      }

      if (!deviceId) {
        throw new UnauthorizedException('Device ID không được cung cấp | DEVICE_ID_REQUIRED');
      }

      const token = authHeader.substring(7);

      // Verify JWT token
      const payload = this.jwtService.verify(token);

      // Kiểm tra token trong database
      const isValid = await this.authService.validateToken(payload.sub, deviceId, token);

      if (!isValid) {
        throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn | TOKEN_INVALID_OR_EXPIRED');
      }

      // Gán user vào request
      req['user'] = {
        userId: payload.sub,
        ten_dang_nhap: payload.ten_dang_nhap,
        vai_tro: payload.vai_tro,
        device_id: deviceId,
      };

      next();
    } catch (error) {
      throw new UnauthorizedException('Xác thực thất bại | AUTHENTICATION_FAILED');
    }
  }
}
