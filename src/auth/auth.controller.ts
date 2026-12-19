import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request as ExpressRequest } from 'express';
import { LocalGuard } from './guards/local.guard';
import { JwtGuard } from './guards/jwt.guard';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}
    
    @Post('login')
    @UseGuards(LocalGuard)
    login(@Req() request: ExpressRequest) {
        return request.user
    }

    @Get('status')
    @UseGuards(JwtGuard)
    status(@Req() request: ExpressRequest) {
        return request.user;
    }
}
