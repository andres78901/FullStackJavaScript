import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './filters/http-exception.filter';

// Cargar variables de entorno ANTES de cualquier otra cosa
// Usar require en lugar de import para compatibilidad con TypeScript
// eslint-disable-next-line @typescript-eslint/no-require-imports
const dotenv = require('dotenv');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');

// Cargar el archivo .env desde la raíz del proyecto backend
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

// Log para verificar que se cargó (solo en desarrollo)
if (process.env.NODE_ENV !== 'production') {
  console.log('📧 Variables Brevo API cargadas:', {
    apiKey: process.env.BREVO_API_KEY ? '✓' : '✗',
    fromEmail: process.env.BREVO_FROM_EMAIL ? '✓' : '✗',
    fromName: process.env.BREVO_FROM_NAME ? '✓' : '✗',
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para el frontend
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });

  // Habilitar validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Aplicar filtro de excepciones global para formato estándar
  app.useGlobalFilters(new HttpExceptionFilter());

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('API Backend')
    .setDescription('Documentación de la API del backend')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
