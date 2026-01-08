import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { VAI_TRO } from '../../common/constants/enums';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<VAI_TRO[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Nếu không có roles được yêu cầu, cho phép truy cập
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Bạn cần đăng nhập để truy cập | AUTHENTICATION_REQUIRED');
    }

    // Kiểm tra xem user có vai trò phù hợp không
    const hasRole = requiredRoles.includes(user.vai_tro);

    if (!hasRole) {
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này | INSUFFICIENT_PERMISSIONS');
    }

    return true;
  }
}
