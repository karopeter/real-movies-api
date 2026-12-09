import {Body, Controller, HttpStatus, Post, HttpCode, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';
import { GetUser } from './get-user.decorator.js';
import { AuthService } from './auth.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    // POST /auth/signup
    @Post('signup')
    signup(@Body() signupDto: SignupDto) {
      return this.authService.signup(signupDto);
    }

    // POST /auth/login
    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    // GET /auth/me 
    @Get('me')
    @UseGuards(AuthGuard)
    getMet(@GetUser('sub') userId: string) {
       return this.authService.getMe(userId);
    }
}
