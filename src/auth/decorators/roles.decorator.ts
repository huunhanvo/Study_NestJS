import { SetMetadata } from '@nestjs/common';
import { VAI_TRO } from '../../common/constants/enums';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: VAI_TRO[]) => SetMetadata(ROLES_KEY, roles);
