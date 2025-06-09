import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { QueryFailedError } from 'typeorm';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private i18n: I18nService) {}

  async catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    let statusCode: number;
    let message: { error: string; message: string; args?: any };

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      message = exception.getResponse() as {
        error: string;
        message: string;
        args?: any;
      };
    } else if (exception instanceof QueryFailedError) {
      // Handle TypeORM query errors (e.g., invalid UUID)
      if (exception.message.includes('invalid input syntax for type uuid')) {
        statusCode = HttpStatus.NOT_FOUND;
        message = {
          error: 'REQUESTED_INFO_NOT_FOUND',
          message: 'The requested info not found',
          args: {},
        };
      } else {
        statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        message = {
          error: 'INTERNAL_SERVER_ERROR',
          message: 'Database error occurred',
          args: {},
        };
      }
    } else {
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      message = {
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
        args: {},
      };
    }

    // Log 500 errors
    if (statusCode === 500) {
      console.error('Server Error:', exception);
    }

    // Translate the message
    const translatedMessage = await this.i18n.t(`error.${message.message}`, {
      args: message.args,
    });

    response.status(statusCode).json({
      statusCode,
      error: message.error,
      message: translatedMessage.replace('error.', ''),
    });
  }
}
