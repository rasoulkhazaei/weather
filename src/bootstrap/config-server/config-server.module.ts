import {
  //  BadGatewayException,
  Module,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config/dist/config.module';
// import   * as Client from 'cloud-config-client';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      // load: [
      //   async () => {
      //     return Client.load({
      //       name: process.env['APP_NAME'],
      //       endpoint: process.env['CONFIG_SERVER_ENDPOINT'],
      //       profiles: process.env['CONFIG_SERVER_PROFILES'],
      //       rejectUnauthorized:
      //         !!+process.env['CONFIG_SERVER_REJECT_UNAUTHORIZED'],
      //       context: process.env,
      //     })
      //       .then((config) => {
      //         return config.properties;
      //       })
      //       .catch((error) => {
      //         console.log(error);
      //         throw new BadGatewayException('Config Server Error');
      //       });
      //   },
      // ],
    }),
  ],
})
export class ConfigServerModule {}
