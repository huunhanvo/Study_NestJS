import { Controller, Get, Query, Param, UseGuards, HttpStatus, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { QueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ResponseData, PaginatedResponse } from '../common/interfaces/response.interface';
import { User } from './entities/user.entity';
import { VAI_TRO } from '../common/constants/enums';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(VAI_TRO.ADMIN) // Chỉ ADMIN mới được xem danh sách tất cả user
  async findAll(@Query() queryDto: QueryDto): Promise<ResponseData<PaginatedResponse<User>>> {
    try {
      const result = await this.usersService.findAll(queryDto);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'OK',
        data: result,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Lỗi khi lấy danh sách người dùng | GET_USERS_ERROR',
        data: null,
        timestamp: new Date(),
      };
    }
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<ResponseData<User>> {
    try {
      const user = await this.usersService.findOneById(id);

      return {
        code: HttpStatus.OK,
        status: true,
        message: 'OK',
        data: user,
      };
    } catch (error) {
      return {
        code: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
        status: false,
        message: error.message || 'Lỗi khi lấy thông tin người dùng | GET_USER_ERROR',
        data: null,
        timestamp: new Date(),
      };
    }
  }
}
