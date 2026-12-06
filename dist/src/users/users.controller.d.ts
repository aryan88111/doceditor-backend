import { AuthenticatedUser } from '../auth/current-user.decorator';
import { UserProfileDto } from '../auth/dto/auth.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class UsersController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    searchUsers(currentUser: AuthenticatedUser, q?: string): Promise<UserProfileDto[]>;
}
