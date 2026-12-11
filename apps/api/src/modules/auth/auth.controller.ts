import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  apiErrorSchema,
  meResponseSchema,
  type MeResponse,
} from '@rolecoast/contracts';
import type { AuthenticatedUser } from '../../common/auth/auth-user.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';

@ApiTags('Auth')
@ApiBearerAuth('supabase')
@Controller('me')
export class AuthController {
  @Get()
  @ApiOkResponse({
    description: 'The authenticated user',
    standardSchema: meResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token',
    standardSchema: apiErrorSchema,
  })
  me(@CurrentUser() user: AuthenticatedUser): MeResponse {
    return { userId: user.id, email: user.email };
  }
}
