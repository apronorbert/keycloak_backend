import { IsString } from 'class-validator';

export class CreateClientRoleDto {
  @IsString()
  roleName: string;
}
