import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { UserProfileDto } from '../auth/dto/auth.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Search other users for document sharing', operationId: 'searchUsers' })
  @ApiQuery({ name: 'q', required: false, description: 'Filter by email or name' })
  @ApiResponse({ status: 200, type: [UserProfileDto] })
  async searchUsers(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query('q') q?: string,
  ): Promise<UserProfileDto[]> {
    const query = q?.trim();
    return this.prisma.user.findMany({
      where: {
        id: { not: currentUser.id },
        ...(query
          ? {
              OR: [
                { email: { contains: query, mode: 'insensitive' } },
                { name: { contains: query, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: { id: true, email: true, name: true },
      orderBy: { name: 'asc' },
      take: 20,
    });
  }
}
