import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

@Entity('nguoi_dung_thiet_bi')
@Index('idx_nguoi_dung_id', ['nguoi_dung_id'])
@Index('idx_device_id', ['device_id'])
export class UserDevice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  nguoi_dung_id: number;

  @Column({ type: 'varchar', length: 255 })
  device_id: string;

  @Column({ type: 'text' })
  token: string;

  @CreateDateColumn({ type: 'timestamp' })
  ngay_tao: Date;

  @Column({ type: 'timestamp', nullable: true })
  ngay_het_han: Date;

  @ManyToOne(() => User, (user) => user.thiet_bi)
  @JoinColumn({ name: 'nguoi_dung_id' })
  nguoi_dung: User;
}
