import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateClientDto {
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  redirectUris?: string[];

  @IsOptional()
  @IsBoolean()
  publicClient?: boolean;

  @IsOptional()
  @IsBoolean()
  standardFlowEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  directAccessGrantsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  serviceAccountsEnabled?: boolean;
}
