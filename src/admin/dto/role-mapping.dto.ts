import { IsArray, IsString } from 'class-validator';

export class RoleMappingDto {
  @IsArray()
  @IsString({ each: true })
  roleNames: string[];
}
