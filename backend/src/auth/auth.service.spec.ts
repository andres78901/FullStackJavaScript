import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User, UserDocument } from '../models/user.schema';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { Model } from 'mongoose';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    password: 'hashedPassword',
    refreshToken: 'refreshToken123',
    createdAt: new Date(),
    comparePassword: jest.fn(),
    save: jest.fn(),
  };

  const mockUserModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    new: jest.fn(),
  };

  beforeEach(async () => {
    // Configurar variables de entorno para los tests
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
    process.env.JWT_EXPIRES_IN = '15m';
    process.env.JWT_REFRESH_EXPIRES_IN = '7d';

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '15m' },
        }),
      ],
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.JWT_SECRET;
    delete process.env.JWT_REFRESH_SECRET;
    delete process.env.JWT_EXPIRES_IN;
    delete process.env.JWT_REFRESH_EXPIRES_IN;
  });

  describe('register', () => {
    it('debería registrar un nuevo usuario exitosamente', async () => {
      const registerDto: RegisterDto = {
        email: 'newuser@example.com',
        password: 'password123',
      };

      const savedUser = {
        ...mockUser,
        _id: '507f1f77bcf86cd799439012',
        email: registerDto.email,
        save: jest.fn().mockResolvedValue(true),
      };

      mockUserModel.findOne.mockResolvedValue(null);

      // Mock del constructor del modelo para simular 'new this.userModel()'
      const MockUserModel = jest.fn().mockImplementation(() => savedUser);

      (service as unknown as { userModel: typeof mockUserModel }).userModel =
        MockUserModel as unknown as Model<UserDocument>;

      (
        service as unknown as { userModel: typeof mockUserModel }
      ).userModel.findOne = mockUserModel.findOne;

      jest.spyOn(service, 'generateTokens').mockResolvedValue({
        accessToken: 'accessToken123',
        refreshToken: 'refreshToken123',
      });

      const result = await service.register(registerDto);

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        email: registerDto.email,
      });
      expect(MockUserModel).toHaveBeenCalledWith({
        email: registerDto.email,
        password: registerDto.password,
      });
      expect(savedUser.save).toHaveBeenCalledTimes(2); // Una vez al crear, otra al guardar refreshToken
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe(registerDto.email);
    });

    it('debería lanzar ConflictException si el email ya existe', async () => {
      const registerDto: RegisterDto = {
        email: 'existing@example.com',
        password: 'password123',
      };

      mockUserModel.findOne.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.register(registerDto)).rejects.toThrow(
        'El correo electrónico ya está registrado',
      );
    });
  });

  describe('login', () => {
    it('debería autenticar un usuario exitosamente', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userWithCompare = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(true),
        save: jest.fn().mockResolvedValue(true),
      };

      mockUserModel.findOne.mockResolvedValue(userWithCompare);
      jest.spyOn(service, 'generateTokens').mockResolvedValue({
        accessToken: 'accessToken123',
        refreshToken: 'refreshToken123',
      });

      const result = await service.login(loginDto);

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        email: loginDto.email,
      });
      expect(userWithCompare.comparePassword).toHaveBeenCalledWith(
        loginDto.password,
      );
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
    });

    it('debería lanzar UnauthorizedException si el usuario no existe', async () => {
      const loginDto: LoginDto = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      mockUserModel.findOne.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Credenciales inválidas',
      );
    });

    it('debería lanzar UnauthorizedException si la contraseña es incorrecta', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const userWithCompare = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(false),
      };

      mockUserModel.findOne.mockResolvedValue(userWithCompare);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Credenciales inválidas',
      );
    });
  });

  describe('refreshToken', () => {
    it('debería renovar tokens exitosamente', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'validRefreshToken',
      };

      const payload = {
        userId: mockUser._id,
        email: mockUser.email,
      };

      const userWithRefresh = {
        ...mockUser,
        refreshToken: 'validRefreshToken',
        save: jest.fn().mockResolvedValue(true),
      };

      jest
        .spyOn(service['jwtRefreshService'], 'verifyAsync')
        .mockResolvedValue(payload);
      mockUserModel.findById.mockResolvedValue(userWithRefresh);
      jest.spyOn(service, 'generateTokens').mockResolvedValue({
        accessToken: 'newAccessToken',
        refreshToken: 'newRefreshToken',
      });

      const result = await service.refreshToken(refreshTokenDto);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.accessToken).toBe('newAccessToken');
      expect(result.refreshToken).toBe('newRefreshToken');
    });

    it('debería lanzar UnauthorizedException si el refresh token es inválido', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'invalidToken',
      };

      jest
        .spyOn(service['jwtRefreshService'], 'verifyAsync')
        .mockRejectedValue(new Error('Invalid token'));

      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        'Refresh token inválido o expirado',
      );
    });

    it('debería lanzar UnauthorizedException si el usuario no existe', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'validRefreshToken',
      };

      const payload = {
        userId: 'nonexistentId',
        email: 'test@example.com',
      };

      jest
        .spyOn(service['jwtRefreshService'], 'verifyAsync')
        .mockResolvedValue(payload);
      mockUserModel.findById.mockResolvedValue(null);

      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        'Refresh token inválido',
      );
    });

    it('debería lanzar UnauthorizedException si el refresh token no coincide', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'validRefreshToken',
      };

      const payload = {
        userId: mockUser._id,
        email: mockUser.email,
      };

      const userWithDifferentToken = {
        ...mockUser,
        refreshToken: 'differentToken',
      };

      jest
        .spyOn(service['jwtRefreshService'], 'verifyAsync')
        .mockResolvedValue(payload);
      mockUserModel.findById.mockResolvedValue(userWithDifferentToken);

      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        'Refresh token inválido',
      );
    });
  });

  describe('validateUser', () => {
    it('debería retornar el usuario si las credenciales son válidas', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      const userWithCompare = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(true),
      };

      mockUserModel.findOne.mockResolvedValue(userWithCompare);

      const result = await service.validateUser(email, password);

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email });
      expect(userWithCompare.comparePassword).toHaveBeenCalledWith(password);
      expect(result).toEqual(userWithCompare);
    });

    it('debería retornar null si el usuario no existe', async () => {
      const email = 'nonexistent@example.com';
      const password = 'password123';

      mockUserModel.findOne.mockResolvedValue(null);

      const result = await service.validateUser(email, password);

      expect(result).toBeNull();
    });

    it('debería retornar null si la contraseña es incorrecta', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';

      const userWithCompare = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(false),
      };

      mockUserModel.findOne.mockResolvedValue(userWithCompare);

      const result = await service.validateUser(email, password);

      expect(result).toBeNull();
    });
  });

  describe('generateTokens', () => {
    it('debería generar access token y refresh token', async () => {
      const userId = '507f1f77bcf86cd799439011';
      const email = 'test@example.com';

      jest.spyOn(jwtService, 'signAsync').mockResolvedValue('accessToken123');
      jest
        .spyOn(service['jwtRefreshService'], 'signAsync')
        .mockResolvedValue('refreshToken123');

      const result = await service.generateTokens(userId, email);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.accessToken).toBe('accessToken123');
      expect(result.refreshToken).toBe('refreshToken123');
      expect(jwtService.signAsync).toHaveBeenCalledWith({ userId, email });

      expect(service['jwtRefreshService'].signAsync).toHaveBeenCalledWith({
        userId,
        email,
      });
    });
  });
});

