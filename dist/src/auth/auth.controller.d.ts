import { AuthService } from './auth.service';
import { AuthenticatedUser } from './current-user.decorator';
import { AuthResponseDto, DemoUserDto, LoginDto, RegisterDto, UserProfileDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<AuthResponseDto>;
    register(dto: RegisterDto): Promise<AuthResponseDto>;
    getDemoUsers(): Promise<DemoUserDto[]>;
    getMe(user: AuthenticatedUser): Promise<UserProfileDto>;
}
