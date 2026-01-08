import { Injectable, NotFoundException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { UserDevice } from './entities/user-device.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryDto } from '../common/dto/query.dto';
import { PaginatedResponse } from '../common/interfaces/response.interface';
import { TRANG_THAI } from '../common/constants/enums';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserDevice)
    private readonly userDeviceRepository: Repository<UserDevice>,
  ) {}

  async genHashedPassword(pass: string): Promise<string> {
    const hashedPassword = await bcrypt.hash(pass, 12);
    return hashedPassword;
  }

  async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      // Kiểm tra username đã tồn tại
      const existingUser = await this.userRepository.findOne({
        where: { ten_dang_nhap: createUserDto.ten_dang_nhap },
      });

      if (existingUser) {
        throw new ConflictException('Tên đăng nhập đã tồn tại | USERNAME_EXISTS');
      }

      // Kiểm tra email đã tồn tại
      const existingEmail = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });

      if (existingEmail) {
        throw new ConflictException('Email đã tồn tại | EMAIL_EXISTS');
      }

      // Mã hóa mật khẩu
      const hashedPassword = await this.genHashedPassword(createUserDto.mat_khau);

      // Tạo user mới
      const user = this.userRepository.create({
        ...createUserDto,
        mat_khau: hashedPassword,
      });

      return await this.userRepository.save(user);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Lỗi khi tạo người dùng | CREATE_USER_ERROR');
    }
  }

  async findAll(queryDto: QueryDto): Promise<PaginatedResponse<User>> {
    const { page = 1, pageSize = 10, sortBy = 'id', sortOrder = 'DESC', f = [] } = queryDto;

    const queryBuilder: SelectQueryBuilder<User> = this.userRepository.createQueryBuilder('nguoi_dung');

    // Áp dụng filters
    if (f && f.length > 0) {
      f.forEach((filter, index) => {
        const paramName = `param${index}`;
        
        switch (filter.operator) {
          case 'eq':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} = :${paramName}`, { [paramName]: filter.value });
            break;
          case 'ne':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} != :${paramName}`, { [paramName]: filter.value });
            break;
          case 'gt':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} > :${paramName}`, { [paramName]: filter.value });
            break;
          case 'gte':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} >= :${paramName}`, { [paramName]: filter.value });
            break;
          case 'lt':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} < :${paramName}`, { [paramName]: filter.value });
            break;
          case 'lte':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} <= :${paramName}`, { [paramName]: filter.value });
            break;
          case 'like':
            queryBuilder.andWhere(`nguoi_dung.${filter.field} LIKE :${paramName}`, { [paramName]: `%${filter.value}%` });
            break;
          case 'includes':
            const values = JSON.parse(filter.value);
            queryBuilder.andWhere(`nguoi_dung.${filter.field} IN (:...${paramName})`, { [paramName]: values });
            break;
        }
      });
    }

    // Đếm tổng số records
    const total = await queryBuilder.getCount();

    // Áp dụng sắp xếp và phân trang
    queryBuilder
      .orderBy(`nguoi_dung.${sortBy}`, sortOrder)
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .select([
        'nguoi_dung.id',
        'nguoi_dung.ten_dang_nhap',
        'nguoi_dung.email',
        'nguoi_dung.ho_ten',
        'nguoi_dung.so_dien_thoai',
        'nguoi_dung.vai_tro',
        'nguoi_dung.trang_thai',
        'nguoi_dung.ngay_tao',
        'nguoi_dung.ngay_cap_nhat',
      ]);

    const items = await queryBuilder.getMany();

    return {
      items,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOneById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: [
        'id',
        'ten_dang_nhap',
        'email',
        'ho_ten',
        'so_dien_thoai',
        'vai_tro',
        'trang_thai',
        'ngay_tao',
        'ngay_cap_nhat',
      ],
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng | USER_NOT_FOUND');
    }

    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { ten_dang_nhap: username },
    });
  }

  async saveUserDevice(userId: number, deviceId: string, token: string, expiresIn: Date): Promise<UserDevice> {
    const userDevice = this.userDeviceRepository.create({
      nguoi_dung_id: userId,
      device_id: deviceId,
      token,
      ngay_het_han: expiresIn,
    });

    return await this.userDeviceRepository.save(userDevice);
  }

  async validateUserDevice(userId: number, deviceId: string, token: string): Promise<boolean> {
    const device = await this.userDeviceRepository.findOne({
      where: {
        nguoi_dung_id: userId,
        device_id: deviceId,
        token,
      },
    });

    if (!device) {
      return false;
    }

    // Kiểm tra token có hết hạn không
    if (device.ngay_het_han && new Date() > device.ngay_het_han) {
      return false;
    }

    return true;
  }

  async removeUserDevice(userId: number, deviceId: string): Promise<void> {
    await this.userDeviceRepository.delete({
      nguoi_dung_id: userId,
      device_id: deviceId,
    });
  }
}
