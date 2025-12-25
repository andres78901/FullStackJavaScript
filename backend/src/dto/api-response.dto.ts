import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ description: 'Response data', example: [] })
  data: T;

  @ApiProperty({
    description: 'Response message',
    example: 'Operation completed successfully',
  })
  message: string;

  @ApiProperty({ description: 'Response code', example: 200 })
  code: number;

  constructor(data: T, message: string, code: number) {
    this.data = data;
    this.message = message;
    this.code = code;
  }

  static success<T>(
    data: T,
    message: string = 'Operation completed successfully',
    code: number = 200,
  ): ApiResponseDto<T> {
    return new ApiResponseDto(data, message, code);
  }

  static error(
    message: string = 'An error occurred',
    code: number = 500,
  ): ApiResponseDto<null> {
    return new ApiResponseDto(null, message, code);
  }
}
