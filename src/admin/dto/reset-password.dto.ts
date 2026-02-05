import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @MinLength(1)
  newPassword: string;

  @IsOptional()
  @IsBoolean()
  temporary?: boolean;
}
