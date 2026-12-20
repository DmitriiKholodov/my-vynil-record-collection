import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma';

interface JwtPayload {
    id: string,
    email: string,
    role: string,
    version: number,
    iat: number,
    exp: number
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        config: ConfigService,
        private readonly prisma: PrismaService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.getOrThrow<string>('JWT_SECRET')
        });
    }

    async validate(payload: JwtPayload) {
        const user = await this.prisma.user.findUnique(
            {
                where: { id: payload.id },
                select: { id: true, email: true, role: true, tokenVersion: true }
            }
        );

        if (!user || user.tokenVersion !== payload.version) {
            throw new UnauthorizedException();
        }

        return { id: user.id, email: user.email, role: user.role, tokenVersion: user.tokenVersion };
    }
}