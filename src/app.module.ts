import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { UsersService } from './auth/users.service';
import { ProjectsController } from './projects/projects.controller';

const ISSUER = 'nestjs-rbac-auth-api';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'dev-only-secret-change-me',
      signOptions: { expiresIn: AuthService.TOKEN_TTL_SECONDS, issuer: ISSUER },
      verifyOptions: { issuer: ISSUER },
    }),
  ],
  controllers: [AuthController, ProjectsController],
  providers: [
    UsersService,
    AuthService,
    // Order matters: authenticate first, then authorize.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
