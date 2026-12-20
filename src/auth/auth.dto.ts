import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class AuthPayloadDto {
    @IsEmail()
    @MaxLength(255)
    email: string;

    @IsString()
    @MinLength(6)
    @MaxLength(100)
    password: string;
}

export class AuthRefreshDto {
    @IsString()
    @IsNotEmpty()
    refreshToken: string;
}