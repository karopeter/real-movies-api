import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Role } from "./role.enum.js";
import { ROLES_KEY } from "./roles.decorator.js";
import { Observable } from "rxjs";

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
      const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
         context.getHandler(),
         context.getClass(),
      ]);
      if (!required || required.length === 0) return true;

      const { user } = context 
         .switchToHttp()
         .getRequest<{ user?: { role?: Role } }>();

         if (!user?.role || !required.includes(user.role)) {
            throw new ForbiddenException('You do not have permission to do this');
         }
         return true;
    }
}