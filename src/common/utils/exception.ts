import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';

export function invalidRequestData(entity: string, uniqueMessage = '') {
  let message = `The entity does not exist`;
  if (uniqueMessage) {
    message = uniqueMessage;
  }
  return new HttpException(
    {
      error: 'INVALID_REQUEST_DATA',
      message,
      args: { entity },
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function deletePermissionDenied(entity: string, reference: string) {
  return new HttpException(
    {
      error: 'DELETE_PERMISSION_DENIED',
      message: `The entity can not deleted due to a reference`,
      args: { entity, reference },
    },
    HttpStatus.BAD_REQUEST,
  );
}

export const requestPermissionDenied = new BadRequestException(
  'Your permission to do this action has denied',
  'REQUEST_PERMISSION_DENIED',
);

export const requestedInfoAlreadyExists = new BadRequestException(
  'There is already a record with requested info',
  'REQUESTED_INFO_ALREADY_EXISTS',
);

export const requestNotPossible = new BadRequestException(
  'This request is not possible',
  'REQUEST_NOT_POSSIBLE',
);

export const requestedInfoNotFound = new HttpException(
  {
    error: 'REQUESTED_INFO_NOT_FOUND',
    message: 'The requested info not found',
  },
  HttpStatus.NOT_FOUND,
);
