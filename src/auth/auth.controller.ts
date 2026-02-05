import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Public } from './decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Public()
  login(@Body() dto: LoginDto) {
    return this.authService.loginWithPassword(dto);
  }

  @Post('refresh')
  @Public()
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refreshToken(dto);
  }

  @Get('sso/login')
  @Public()
  ssoLogin(
    @Query('redirect_uri') redirectUri: string | undefined,
    @Res() res: Response,
  ) {
    const { url } = this.authService.createSsoLoginUrl(redirectUri);
    return res.redirect(url);
  }

  @Get('sso/callback')
  @Public()
  ssoCallback(
    @Query('code') code: string,
    @Query('state') state: string | undefined,
    @Query('redirect_uri') redirectUri: string | undefined,
  ) {
    if (!code) {
      throw new BadRequestException('Missing code');
    }
    return this.authService.exchangeCodeForToken(code, state, redirectUri);
  }

  @Get('me')
  me(@Req() req: Request) {
    return req.user;
  }
}
