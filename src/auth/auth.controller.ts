import { Body, Controller, Get, HttpCode, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request as ExpressRequest } from 'express';
import { LocalGuard } from './guards/local.guard';
import { JwtGuard } from './guards/jwt.guard';
import { AuthPayloadDto, AuthRefreshDto } from './auth.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('register')
    register(@Body() dto: AuthPayloadDto) {
        return this.authService.register(dto.email, dto.password);
    }

    @Post('login')
    @UseGuards(LocalGuard)
    @HttpCode(200)
    async login(@Req() request: ExpressRequest) {
        if (!request.user) {
            throw new UnauthorizedException();
        }

        return this.authService.login(request.user);
    }

    @Post('logout')
    @HttpCode(204)
    async logout(@Body() dto: AuthRefreshDto) {
        await this.authService.logout(dto.refreshToken);
    }

    @Post('refresh')
    @HttpCode(200)
    refresh(@Body() dto: AuthRefreshDto) {
        return this.authService.refresh(dto.refreshToken);
    }

    @Post('revoke-all')
    @UseGuards(JwtGuard)
    @HttpCode(204)
    async revokeAll(@Req() request: ExpressRequest) {
        if (!request.user) {
            throw new UnauthorizedException();
        }

        await this.authService.revokeAll(request.user.id);
    }

    @Get('me')
    @UseGuards(JwtGuard)
    @HttpCode(200)
    me(@Req() request: ExpressRequest) {
        if (!request.user) {
            throw new UnauthorizedException();
        }

        return this.authService.me(request.user.id);
    }
}
