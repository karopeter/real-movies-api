import {
  CanActivate, 
  ExecutionContext, 
  Injectable,
  UnauthorizedException
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

interface AuthRequest extends Request {
  user?: { sub: string; email: string; role: string };
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}
 
  // async async canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    
  // }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }

    try {
     request.user = await this.jwtService.verifyAsync(token);
    } catch {
      throw new  UnauthorizedException('Invalid or expired token');
    }

    return true;
  }
}
