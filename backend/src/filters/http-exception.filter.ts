import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiResponseDto } from '../dto/api-response.dto';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          (exceptionResponse as any).message || exception.message;

    const apiResponse = ApiResponseDto.error(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      Array.isArray(message) ? message.join(', ') : message,
      status,
    );

    response.status(status).json(apiResponse);
  }
}
