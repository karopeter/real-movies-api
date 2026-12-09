import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface JwtUser {
  sub: string;
  email: string;
  role: string;
}

export const GetUser = createParamDecorator(
  (key: keyof JwtUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: JwtUser }>();
    return key ? request.user?.[key] : request.user;
  },
);