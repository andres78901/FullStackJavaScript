import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy, JwtPayload } from './jwt.strategy';
import { User } from '../../models/user.schema';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    password: 'hashedPassword',
    refreshToken: 'refreshToken123',
    createdAt: new Date(),
  };

  const mockUserModel = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    // Configurar variables de entorno para el test
    process.env.JWT_SECRET = 'test-secret';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.JWT_SECRET;
  });

  describe('validate', () => {
    it('debería retornar el usuario si existe', async () => {
      const payload: JwtPayload = {
        userId: mockUser._id,
        email: mockUser.email,
      };

      mockUserModel.findById.mockResolvedValue(mockUser);

      const result = await strategy.validate(payload);

      expect(mockUserModel.findById).toHaveBeenCalledWith(payload.userId);
      expect(result).toEqual(mockUser);
    });

    it('debería lanzar UnauthorizedException si el usuario no existe', async () => {
      const payload: JwtPayload = {
        userId: 'nonexistentId',
        email: 'test@example.com',
      };

      mockUserModel.findById.mockResolvedValue(null);

      await expect(strategy.validate(payload)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(strategy.validate(payload)).rejects.toThrow(
        'Usuario no encontrado',
      );
    });

    it('debería usar userId del payload para buscar el usuario', async () => {
      const payload: JwtPayload = {
        userId: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
      };

      mockUserModel.findById.mockResolvedValue(mockUser);

      await strategy.validate(payload);

      expect(mockUserModel.findById).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
      );
      expect(mockUserModel.findById).toHaveBeenCalledTimes(1);
    });
  });
});

