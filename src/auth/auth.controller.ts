import {Body, Controller, HttpStatus, Post, HttpCode } from '@nestjs/common';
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
}
