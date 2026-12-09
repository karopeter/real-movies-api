import { IsEmail, IsEnum, IsOptional, IsString, Length, MinLength } from "class-validator";
import { Role } from "../role.enum.js";

export class SignupDto {
    @IsString()
    @Length(2, 100)
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsOptional()
    @IsEnum(Role)
    role?: Role;

    @IsOptional()
    @IsString()
    adminKey?: string;
}