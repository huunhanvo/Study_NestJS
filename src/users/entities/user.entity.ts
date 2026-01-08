import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { TRANG_THAI, VAI_TRO } from '../../common/constants/enums';
import { UserDevice } from './user-device.entity';

@Entity('nguoi_dung')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  ten_dang_nhap: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  mat_khau: string;

  @Column({ type: 'varchar', length: 100 })
  ho_ten: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  so_dien_thoai: string;

  @Column({
    type: 'enum',
    enum: VAI_TRO,
    default: VAI_TRO.USER,
  })
  vai_tro: VAI_TRO;

  @Column({
    type: 'enum',
    enum: TRANG_THAI,
    default: TRANG_THAI.DANG_HOAT_DONG,
  })
  trang_thai: TRANG_THAI;

  @CreateDateColumn({ type: 'timestamp' })
  ngay_tao: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  ngay_cap_nhat: Date;

  @OneToMany(() => UserDevice, (device) => device.nguoi_dung)
  thiet_bi: UserDevice[];
}
