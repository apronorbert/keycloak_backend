import { IsString } from 'class-validator';

export class AssignGroupDto {
  @IsString()
  usernameOrEmail: string;

  @IsString()
  groupName: string;
}
