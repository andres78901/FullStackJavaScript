import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseWithCountDto<T> {
  @ApiProperty({ description: 'Response data', example: [] })
  data: T;

  @ApiProperty({ description: 'Total number of records', example: 4 })
  count: number;

  @ApiProperty({
    description: 'Response message',
    example: 'Operation completed successfully',
  })
  message: string;

  @ApiProperty({ description: 'Response code', example: 200 })
  code: number;

  constructor(data: T, count: number, message: string, code: number) {
    this.data = data;
    this.count = count;
    this.message = message;
    this.code = code;
  }

  static success<T>(
    data: T,
    count: number,
    message: string = 'Operation completed successfully',
    code: number = 200,
  ): ApiResponseWithCountDto<T> {
    return new ApiResponseWithCountDto(data, count, message, code);
  }
}
