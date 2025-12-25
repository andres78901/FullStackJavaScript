import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard para proteger rutas que requieren autenticación JWT
 *
 * Uso:
 * @UseGuards(JwtAuthGuard)
 * @Get('protected-route')
 * getProtectedData() {
 *   return 'This is protected';
 * }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
