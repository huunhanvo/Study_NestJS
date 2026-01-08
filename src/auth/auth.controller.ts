import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service';
import { Public } from './decorators/public.decorator';
import { Roles } from './decorators/roles.decorator';
import { UserReq } from './decorators/user.decorator';
import type { UserReqData } from './decorators/user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { ResponseData } from '../common/interfaces/response.interface';
import { VAI_TRO } from '../common/constants/enums';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() createUserDto: CreateUserDto): Promise<ResponseData<any>> {
    try {
      const user = await this.usersService.create(createUserDto);
      
      // Không trả về mật khẩu
      const { mat_khau, ...userWithoutPassword } = user;

      return {
        code: HttpStatus.CREATED,
        status: true,
        message: 'Đăng ký thành công | REGISTER_SUCCESS',
        data: userWithoutPassword,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Đăng ký thất bại | REGISTER_FAILED',
        data: null,
        timestamp: new Date(),
      };
    }
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<ResponseData<any>> {
    try {
      const result = await this.authService.login(loginDto);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Đăng nhập thành công | LOGIN_SUCCESS',
        data: result,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Đăng nhập thất bại | LOGIN_FAILED',
        data: null,
        timestamp: new Date(),
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@UserReq() user: UserReqData): Promise<ResponseData<null>> {
    try {
      await this.authService.logout(user.userId, user.device_id);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'Đăng xuất thành công | LOGOUT_SUCCESS',
        data: null,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Đăng xuất thất bại | LOGOUT_FAILED',
        data: null,
        timestamp: new Date(),
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@UserReq() user: UserReqData): Promise<ResponseData<any>> {
    try {
      const userProfile = await this.usersService.findOneById(user.userId);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'OK',
        data: userProfile,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Lấy thông tin thất bại | GET_PROFILE_FAILED',
        data: null,
        timestamp: new Date(),
      };
    }
  }
}
