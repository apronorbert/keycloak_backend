import { IsArray, IsString } from 'class-validator';

export class RoleCompositeDto {
  @IsArray()
  @IsString({ each: true })
  roleNames: string[];
}
