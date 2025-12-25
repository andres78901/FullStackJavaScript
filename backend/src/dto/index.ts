/**
 * Exportación centralizada de todos los DTOs
 *
 * Ejemplo de uso:
 * import { CreateExampleDto, UpdateExampleDto, ApiResponseDto, ApiResponseWithCountDto } from './dto';
 * import { RegisterDto, LoginDto, RefreshTokenDto, AuthResponseDto } from './dto';
 * import { CreateUserDto, UpdateUserDto, AdminUserResponseDto } from './dto';
 * import { CreateRoleDto, UpdateRoleDto, RoleResponseDto } from './dto';
 */

export * from './create-example.dto';
export * from './update-example.dto';
export * from './api-response.dto';
export * from './api-response-with-count.dto';
export * from './register.dto';
export * from './login.dto';
export * from './refresh-token.dto';
export * from './auth-response.dto';
export * from './create-user.dto';
export * from './update-user.dto';
export * from './user-response.dto';
export * from './create-role.dto';
export * from './update-role.dto';
export * from './role-response.dto';
export * from './create-permission.dto';
export * from './update-permission.dto';
export * from './permission-response.dto';
