export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RegisterDto {
    email: string;
    name: string;
    password: string;
}
export declare class UserProfileDto {
    id: string;
    email: string;
    name: string;
}
export declare class AuthResponseDto {
    accessToken: string;
    user: UserProfileDto;
}
export declare class DemoUserDto {
    id: string;
    email: string;
    name: string;
}
