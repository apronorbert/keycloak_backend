import { IsString } from 'class-validator';

export class AssignRoleDto {
  @IsString()
  usernameOrEmail: string;

  @IsString()
  roleName: string;
}
