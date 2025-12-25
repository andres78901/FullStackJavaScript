# 📁 Estructura del Proyecto

Este documento describe la organización de carpetas y archivos del proyecto backend.

## 🗂️ Estructura de Carpetas

```
src/
├── controllers/          # Controladores (Endpoints de la API)
│   ├── app.controller.ts
│   ├── app.controller.spec.ts
│   └── index.ts          # Exportación centralizada
│
├── services/             # Servicios (Lógica de negocio)
│   ├── app.service.ts
│   └── index.ts          # Exportación centralizada
│
├── models/               # Modelos/Entidades (Estructura de datos)
│   └── index.ts          # Exportación centralizada
│
├── dto/                  # DTOs (Data Transfer Objects)
│   └── index.ts          # Exportación centralizada
│
├── app.module.ts         # Módulo principal de NestJS
└── main.ts               # Punto de entrada de la aplicación
```

## 📋 Descripción de Carpetas

### `controllers/`
Contiene todos los controladores de la aplicación. Los controladores manejan las peticiones HTTP y definen los endpoints de la API.

**Ejemplo:**
```typescript
import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('example')
@Controller('example')
export class ExampleController {
  // Endpoints aquí
}
```

### `services/`
Contiene la lógica de negocio de la aplicación. Los servicios son inyectables y se utilizan desde los controladores.

**Ejemplo:**
```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class ExampleService {
  // Lógica de negocio aquí
}
```

### `models/`
Contiene las entidades y modelos de datos que representan la estructura de la base de datos o los objetos del dominio.

**Ejemplo:**
```typescript
export class ExampleModel {
  id: string;
  name: string;
  createdAt: Date;
}
```

### `dto/`
Contiene los Data Transfer Objects (DTOs) que se utilizan para validar y transferir datos entre las capas de la aplicación.

**Ejemplo:**
```typescript
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateExampleDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
```

## 🔄 Convenciones de Importación

Para mantener el código organizado, se recomienda usar las exportaciones centralizadas:

```typescript
// ✅ Correcto - Usar index.ts
import { AppController } from './controllers';
import { AppService } from './services';
import { ExampleModel } from './models';
import { CreateExampleDto } from './dto';

// ❌ Evitar - Imports directos
import { AppController } from './controllers/app.controller';
```

## 📝 Notas

- Cada carpeta tiene un archivo `index.ts` para exportaciones centralizadas
- Los tests deben estar junto a los archivos que prueban (ej: `app.controller.spec.ts` junto a `app.controller.ts`)
- Los controladores deben ser delgados y delegar la lógica a los servicios
- Los modelos y DTOs deben estar claramente separados

