import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
    constructor(
     private usersService: UsersService,
     private jwtService: JwtService,
    ) {}

    async signup(signupDto: SignupDto) {
        const existing = await this.usersService.findByEmail(signupDto.email.toLowerCase());
        if (existing) {
            throw new ConflictException('Email is already in use');
        }

        const hashedPassword = await bcrypt.hash(signupDto.password, 10);
        const user = await this.usersService.create({
            name: signupDto.name,
            email: signupDto.email,
            password: hashedPassword,
        });

        return { id: user.id, name: user.name, email: user.email };
    }

    async login(loginDto: LoginDto) {
       const user = await this.usersService.findByEmail(loginDto.email.toLowerCase());

       // Same message for both cases so attackers can't tell which emails exist
       const passwordMatches = 
          user && (await bcrypt.compare(loginDto.password, user.password));
       if (!user || !passwordMatches) {
        throw new UnauthorizedException('Invalid email or password');
       }

       const payload = { sub: user.id, email: user.email };
       return { access_token: await this.jwtService.signAsync(payload) };
    }
}
