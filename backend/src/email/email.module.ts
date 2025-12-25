import { Module } from '@nestjs/common';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';

/**
 * Módulo de email
 * 
 * Proporciona funcionalidad para enviar emails usando una cuenta genérica
 */
@Module({
  controllers: [EmailController],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
