import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Role } from './role.enum.js';

@Injectable()
export class AuthService {
    constructor(
     private usersService: UsersService,
     private jwtService: JwtService,
     private config: ConfigService,
    ) {}

    async signup(signupDto: SignupDto) {
      const role = signupDto.role ?? Role.User;

      // Check the key before anything else to outsider's can't probe for emails
      if (role === Role.Admin) {
        this.assertValidAdminKey(signupDto.adminKey);
      }

      const existing = await this.usersService.findByEmail(signupDto.email.toLowerCase());
      if (existing) {
        throw new ConflictException('Email is already in use');
      }

      const hashedPassword = await bcrypt.hash(signupDto.password, 10);
      const user = await this.usersService.create({
        name: signupDto.name,
        email: signupDto.email,
        password: hashedPassword,
        role
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...(await this.signToken(user.id, user.email, user.role))
      };
    }

    async login(loginDto: LoginDto) {
       const user = await this.usersService.findByEmail(loginDto.email.toLowerCase());

       // Same message for both cases so attackers can't tell which emails exist
       const passwordMatches = 
          user && (await bcrypt.compare(loginDto.password, user.password));
       if (!user || !passwordMatches) {
        throw new UnauthorizedException('Invalid email or password');
       }
       return this.signToken(user.id, user.email, user.role);
    }

    async signToken(
      userId: string,
      email: string,
      role: Role,
    ): Promise<{access_token: string }> {
      const payload = { sub: userId, email, role };
      return { access_token: await this.jwtService.signAsync(payload) };
   }

   async getMe(userId: string) {
      const user = await this.usersService.findById(userId);
      if (!user) {
        throw new UnauthorizedException('User no longer exists');
      }
      return { id: user.id, name: user.name, email: user.email, role: user.role };
   }

   private assertValidAdminKey(provided?: string) {
     const expected = this.config.get<string>('ADMIN_SIGNUP_KEY');

     // Same message in every failure case, so nothing leaks about the setup
     const denied = new ForbiddenException('Admin signup is not allowed');
     if (!expected || !provided) throw denied;

     const a = Buffer.from(provided);
     const b = Buffer.from(expected);
     if (a.length !== b.length || !timingSafeEqual(a, b)) throw denied;
   }
}
