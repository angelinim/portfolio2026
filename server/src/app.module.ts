import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProjectsModule } from './projects/projects.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { API_PREFIX } from './app.setup';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import * as joi from 'joi';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: joi.object({
        PORT: joi.number().port().default(3000),
        NODE_ENV: joi
          .valid('production', 'development', 'test')
          .default('development'),
        CLIENT_DIST_PATH: joi.string().optional(),
      }),
      validationOptions: {
        libraryOptions: {
          allowUnknown: true,
          abortEarly: false,
        },
      },
    }),
    ProjectsModule,
    ServeStaticModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          rootPath:
            config.get('CLIENT_DIST_PATH') ||
            join(__dirname, '..', '..', 'client', 'dist'),
          exclude: [`/${API_PREFIX}/{*path}`],
        },
      ],
    }),
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
