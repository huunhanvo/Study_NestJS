import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UserReqData {
  userId: number;
  ten_dang_nhap: string;
  vai_tro: string;
  device_id: string;
}

export const UserReq = createParamDecorator((data: unknown, ctx: ExecutionContext): UserReqData => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
