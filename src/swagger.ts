import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const version = require('./../package.json').version;

export function setupSwagger(
  app: INestApplication,
  configService: ConfigService,
) {
  const config = new DocumentBuilder()
    .setTitle('NodeJs Template')
    .addServer(
      configService.get('config.server.profiles') === 'prod'
        ? `${configService.get('gateway.url')}${configService.get('app.name')}`
        : '',
    )
    .setVersion(version)
    .addOAuth2(
      {
        type: 'oauth2',
        flows: {
          password: {
            tokenUrl: `${
              configService.get('config.server.profiles') === 'prod'
                ? configService.get('gateway.url') +
                  configService.get('app.name')
                : ''
            }/api/v1/auth/login`,
            refreshUrl: `${
              configService.get('config.server.profiles') === 'prod'
                ? configService.get('gateway.url') +
                  configService.get('app.name')
                : ''
            }/api/v1/auth/refresh-token`,
            scopes: {},
          },
        },
      },
      'keycloak-auth',
    )
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer-auth',
    )
    .addBasicAuth({ type: 'http' }, 'basic-auth')
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('/api/doc', app, document, {
    swaggerOptions: {
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
    },
  });
}
/*  
import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

// eslint-disable-next-line @typescript-eslint/no-var-requires
import { version } from '../package.json';

export function setupSwagger(
  app: INestApplication,
  configService: ConfigService,
) {
  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription('The API description')
    .setVersion(version)
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer-auth',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
    },
  });
}
*/
