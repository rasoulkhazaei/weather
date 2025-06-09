import { applyDecorators, Controller, UseGuards } from '@nestjs/common';
import { BaseRouteName } from '@nestjsx/crud/lib/types/base-route-name.type';
import {
  AuthOptions,
  Crud,
  CrudAuth,
  DtoOptions,
  JoinOptions,
  ParamOption,
} from '@nestjsx/crud';
import { AuthGuard, RoleGuard, Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthRole } from '../services/auth-role';
import { CreateInterceptor } from '../interceptors/create.interceptor';
import { UpdateInterceptor } from '../interceptors/update.interceptor';

export type CrudControllerParam = {
  apiTag: string;
  apiUrl: string;
  model: any;
  routes?: BaseRouteName[];
  join?: JoinOptions;
  primaryKey?: string;
  primaryKeyOptions?: ParamOption;
  alwaysPaginate?: boolean;
  paginateLimit?: number;
  decorators?: CrudControllerDecorators;
  dto?: DtoOptions;
  crudAuth?: AuthOptions;
};

export type CrudControllerDecorators = {
  getOneBase?: any[];
  getManyBase?: any[];
  createOneBase?: any[];
  updateOneBase?: any[];
  deleteOneBase?: any[];
};

export function BasicCrudController({
  apiTag,
  apiUrl,
  model,
  routes = [
    'getOneBase',
    'getManyBase',
    'createOneBase',
    'updateOneBase',
    'deleteOneBase',
  ],
  join = {},
  primaryKey = 'id',
  primaryKeyOptions = {
    field: 'id',
    type: 'string',
    primary: true,
  },
  alwaysPaginate = true,
  paginateLimit = 10,
  decorators = null,
  dto = null,
  crudAuth = null,
}: CrudControllerParam) {
  const routesWithOption = Object.assign(
    {},
    ...routes.map((route) => {
      switch (route) {
        case 'getOneBase': {
          return {
            [route]: {
              decorators: [
                ...(decorators?.getOneBase || []),
                Roles({ roles: AuthRole.ALL }),
              ],
            },
          };
        }
        case 'getManyBase': {
          return {
            [route]: {
              decorators: [
                ...(decorators?.getManyBase || []),
                Roles({ roles: AuthRole.ALL }),
              ],
            },
          };
        }
        case 'createOneBase': {
          return {
            [route]: {
              decorators: [
                ...(decorators?.createOneBase || []),
                Roles({ roles: AuthRole.ONLY_WRITERS }),
              ],
              interceptors: [CreateInterceptor],
            },
          };
        }
        case 'updateOneBase': {
          return {
            [route]: {
              allowParamsOverride: true,
              decorators: [
                ...(decorators?.updateOneBase || []),
                Roles({ roles: AuthRole.ONLY_WRITERS }),
              ],
              interceptors: [UpdateInterceptor],
            },
          };
        }
        case 'deleteOneBase': {
          return {
            [route]: {
              returnDeleted: true,
              decorators: [
                ...(decorators?.deleteOneBase || []),
                Roles({ roles: AuthRole.ONLY_WRITERS }),
              ],
            },
          };
        }
      }
    }),
  );
  return applyDecorators(
    CrudAuth(crudAuth),
    Crud({
      query: {
        join: join,
        alwaysPaginate: alwaysPaginate,
        limit: paginateLimit,
        exclude: ['id'],
      },
      model: {
        type: model,
      },
      dto: dto,
      routes: {
        only: routes,
        ...routesWithOption,
      },
      params: {
        [primaryKey]: primaryKeyOptions,
      },
    }),
    ApiTags(apiTag),
    Controller(apiUrl),
    ApiBearerAuth('keycloak-auth'),
    ApiBearerAuth('bearer-auth'),
    UseGuards(AuthGuard, RoleGuard),
  );
}
