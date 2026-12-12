import { BadRequestException, Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, TokenResponse } from './auth.service';
import { AuthUser, Public } from './auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: { email?: unknown; password?: unknown }): Promise<TokenResponse> {
    if (typeof body?.email !== 'string' || typeof body?.password !== 'string') {
      throw new BadRequestException('email and password are required');
    }
    return this.auth.login(body.email, body.password);
  }

  @Get('me')
  me(@Req() request: Request & { user: AuthUser }): AuthUser {
    return request.user;
  }
}
