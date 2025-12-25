import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthResponse: AuthResponseDto = {
    accessToken: 'accessToken123',
    refreshToken: 'refreshToken123',
    user: {
      id: '507f1f77bcf86cd799439011',
      email: 'test@example.com',
      createdAt: new Date(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
            refreshToken: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('debería registrar un usuario y retornar ApiResponse con status 201', async () => {
      const registerDto: RegisterDto = {
        email: 'newuser@example.com',
        password: 'password123',
      };

      jest.spyOn(authService, 'register').mockResolvedValue(mockAuthResponse);

      const result = await controller.register(registerDto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(authService.register).toHaveBeenCalledWith(registerDto);
      expect(result).toBeInstanceOf(ApiResponseDto);
      expect(result.code).toBe(HttpStatus.CREATED);
      expect(result.message).toContain('Usuario registrado correctamente');
      expect(result.message).toContain(mockAuthResponse.user.id);
      expect(result.data).toEqual(mockAuthResponse);
    });
  });

  describe('login', () => {
    it('debería autenticar un usuario y retornar ApiResponse con status 200', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      jest.spyOn(authService, 'login').mockResolvedValue(mockAuthResponse);

      const result = await controller.login(loginDto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toBeInstanceOf(ApiResponseDto);
      expect(result.code).toBe(HttpStatus.OK);
      expect(result.message).toContain('Usuario autenticado correctamente');
      expect(result.message).toContain(mockAuthResponse.user.id);
      expect(result.data).toEqual(mockAuthResponse);
    });
  });

  describe('refresh', () => {
    it('debería renovar tokens y retornar ApiResponse con status 200', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'refreshToken123',
      };

      jest
        .spyOn(authService, 'refreshToken')
        .mockResolvedValue(mockAuthResponse);

      const result = await controller.refresh(refreshTokenDto);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(authService.refreshToken).toHaveBeenCalledWith(refreshTokenDto);
      expect(result).toBeInstanceOf(ApiResponseDto);
      expect(result.code).toBe(HttpStatus.OK);
      expect(result.message).toContain('Tokens renovados correctamente');
      expect(result.message).toContain(mockAuthResponse.user.id);
      expect(result.data).toEqual(mockAuthResponse);
    });
  });

  describe('getProfile', () => {
    it('debería retornar el perfil del usuario autenticado', () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        createdAt: new Date(),
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const result = controller.getProfile(mockUser as any);

      expect(result).toBeInstanceOf(ApiResponseDto);
      expect(result.code).toBe(HttpStatus.OK);
      expect(result.message).toContain('Perfil obtenido correctamente');
      expect(result.message).toContain(mockUser._id);
      expect(result.data).toEqual({
        id: mockUser._id,
        email: mockUser.email,
        createdAt: mockUser.createdAt,
      });
    });
  });
});

