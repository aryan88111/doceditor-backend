import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthResponseDto, DemoUserDto, LoginDto, RegisterDto, UserProfileDto } from './dto/auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<AuthResponseDto>;
    register(dto: RegisterDto): Promise<AuthResponseDto>;
    getDemoUsers(): Promise<DemoUserDto[]>;
    getProfile(userId: string): Promise<UserProfileDto>;
    private buildAuthResponse;
}
