import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './controllers/app.controller';
import { AppService } from './services/app.service';
import { Example, ExampleSchema } from './models/example.schema';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { EmailModule } from './email/email.module';
import { PermissionsModule } from './permissions/permissions.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/pruebasnestjs',
    ),
    MongooseModule.forFeature([{ name: Example.name, schema: ExampleSchema }]),
    AuthModule,
    UsersModule,
    RolesModule,
    EmailModule,
    PermissionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
