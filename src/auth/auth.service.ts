import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuthPayloadDto } from './auth.dto';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly prisma: PrismaService,
    ) {}

    private hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    private generateRefreshToken() {
        return randomBytes(48).toString('hex');
    }

    async validateUser({ email, password }: AuthPayloadDto) {
        const foundUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!foundUser) {
            return null;
        }

        const isPasswordValid = await bcrypt.compare(password, foundUser.passwordHash);
        if (!isPasswordValid) {
            return null;
        }

        return { id: foundUser.id, email: foundUser.email, role: foundUser.role, tokenVersion: foundUser.tokenVersion };
    }

    async register(email: string, password: string) {
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new ConflictException('Email already taken');
        }

        const passwordHash = await bcrypt.hash(password, 10);

        return this.prisma.user.create({
            data: { email, passwordHash },
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });
    }

    async login(user: Express.User) {
        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email,
            role: user.role,
            version: user.tokenVersion
        });

        const refreshToken = this.generateRefreshToken()

        await this.prisma.refreshToken.create({
            data: {
                tokenHash: this.hashToken(refreshToken),
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        return { accessToken, refreshToken };
    }

    async logout(refreshToken: string) {
        const tokenHash = this.hashToken(refreshToken);

        await this.prisma.refreshToken.updateMany({
            where: { tokenHash, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }

    async revokeAll(id: Express.User['id']) {
        await this.prisma.$transaction([
            this.prisma.refreshToken.updateMany({
                where: { userId: id, revokedAt: null },
                data: { revokedAt: new Date() },
            }),
            this.prisma.user.update({
                where: { id },
                data: { tokenVersion: { increment: 1 } },
            }),
        ]);
    }

    async refresh(refreshToken: string) {
        const tokenHash = this.hashToken(refreshToken);

        const record = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
        });

        if (!record) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        if (record.revokedAt) {
            await this.prisma.refreshToken.updateMany({
                where: { userId: record.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
            throw new UnauthorizedException('Refresh token reuse detected');
        }

        if (record.expiresAt < new Date()) {
            throw new UnauthorizedException('Refresh token expired');
        }

        const newRefreshToken = this.generateRefreshToken();

        await this.prisma.$transaction([
            this.prisma.refreshToken.update({
                where: { id: record.id },
                data: { revokedAt: new Date() },
            }),
            this.prisma.refreshToken.create({
                data: {
                    tokenHash: this.hashToken(newRefreshToken),
                    userId: record.userId,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            }),
        ]);

        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: record.userId },
        });

        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email,
            role: user.role,
            version: user.tokenVersion
        });

        return { accessToken, refreshToken: newRefreshToken };
    }

    async me(id: Express.User['id']) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }
}