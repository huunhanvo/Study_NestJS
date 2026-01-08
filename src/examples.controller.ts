import { Controller, Get, Post, Put, Delete, UseGuards, Body, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserReq, UserReqData } from '../auth/decorators/user.decorator';
import { VAI_TRO } from '../common/constants/enums';

/**
 * Controller ví dụ về cách phân quyền
 * Minh họa các cấp độ phân quyền khác nhau
 */
@Controller('examples')
export class ExamplesController {
  
  // ========================================
  // 1. PUBLIC - Ai cũng truy cập được (không cần đăng nhập)
  // ========================================
  
  @Public()
  @Get('public')
  publicEndpoint() {
    return {
      message: 'Endpoint này công khai, ai cũng truy cập được',
      requiresAuth: false,
    };
  }

  // ========================================
  // 2. AUTHENTICATED - Cần đăng nhập (không phân biệt vai trò)
  // ========================================
  
  @UseGuards(JwtAuthGuard)
  @Get('authenticated')
  authenticatedEndpoint(@UserReq() user: UserReqData) {
    return {
      message: 'Chỉ cần đăng nhập là truy cập được',
      user: {
        id: user.userId,
        username: user.ten_dang_nhap,
        role: user.vai_tro,
      },
    };
  }

  // ========================================
  // 3. ADMIN ONLY - Chỉ ADMIN
  // ========================================
  
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(VAI_TRO.ADMIN)
  @Get('admin-only')
  adminOnlyEndpoint(@UserReq() user: UserReqData) {
    return {
      message: 'Chỉ ADMIN mới xem được nội dung này',
      user: user.ten_dang_nhap,
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(VAI_TRO.ADMIN)
  @Delete('admin-only/:id')
  adminDeleteEndpoint(@Param('id') id: string) {
    return {
      message: `Chỉ ADMIN mới xóa được item ${id}`,
    };
  }

  // ========================================
  // 4. ADMIN hoặc USER - Nhiều vai trò
  // ========================================
  
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(VAI_TRO.ADMIN, VAI_TRO.USER)
  @Get('multi-roles')
  multiRolesEndpoint(@UserReq() user: UserReqData) {
    return {
      message: 'ADMIN hoặc USER đều xem được',
      yourRole: user.vai_tro,
    };
  }

  // ========================================
  // 5. Áp dụng cho TOÀN CONTROLLER
  // ========================================
  // Nếu muốn áp dụng guards cho tất cả endpoints trong controller,
  // đặt @UseGuards ở cấp controller như trong UsersController
}

/**
 * Controller với phân quyền toàn cục
 * Tất cả endpoints đều yêu cầu ADMIN
 */
@Controller('admin-area')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(VAI_TRO.ADMIN) // Áp dụng cho TẤT CẢ endpoints trong controller
export class AdminAreaController {
  
  @Get('dashboard')
  getDashboard() {
    return { message: 'Admin Dashboard' };
  }

  @Get('users')
  getUsers() {
    return { message: 'Manage all users' };
  }

  @Post('settings')
  updateSettings(@Body() data: any) {
    return { message: 'Update system settings' };
  }
  
  // Tất cả các endpoints trên đều yêu cầu ADMIN
  // Không cần @Roles ở từng endpoint nữa
}
