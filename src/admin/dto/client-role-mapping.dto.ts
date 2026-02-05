import { IsArray, IsString } from 'class-validator';

export class ClientRoleMappingDto {
  @IsArray()
  @IsString({ each: true })
  roleNames: string[];
}
