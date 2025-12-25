# Guía de Pruebas Unitarias

Este proyecto utiliza **Vitest** y **React Testing Library** para las pruebas unitarias.

## Instalación

Primero, instala las dependencias:

```bash
npm install
```

## Ejecutar Pruebas

### Ejecutar todas las pruebas
```bash
npm test
```

### Ejecutar pruebas en modo watch
```bash
npm test -- --watch
```

### Ejecutar pruebas con UI
```bash
npm run test:ui
```

### Ejecutar pruebas con cobertura
```bash
npm run test:coverage
```

## Estructura de Pruebas

Las pruebas están organizadas en el archivo `src/App.test.tsx` y cubren:

### ✅ Funcionalidades Probadas

1. **Renderizado inicial**
   - Renderizado del título principal
   - Renderizado del formulario de creación
   - Carga y visualización de recursos
   - Contador de recursos

2. **Crear recurso**
   - Creación exitosa de recurso
   - Manejo de errores al crear

3. **Ver recurso**
   - Apertura del modal de visualización
   - Cierre del modal

4. **Editar recurso**
   - Apertura del modal de edición
   - Actualización exitosa de recurso

5. **Eliminar recurso**
   - Apertura del modal de confirmación
   - Eliminación exitosa de recurso

6. **Filtrado**
   - Filtrado por nombre
   - Filtrado por descripción
   - Mensaje cuando no hay resultados
   - Conversión automática a minúsculas

7. **Paginación**
   - Visualización de controles de paginación
   - Cambio de página

8. **Botón de actualizar**
   - Actualización de la lista

9. **Estados de carga y error**
   - Indicador de carga
   - Mensaje de error

## Configuración

- **Framework de testing**: Vitest
- **Librería de testing**: React Testing Library
- **Entorno**: jsdom
- **Cobertura**: v8

## Archivos de Configuración

- `vite.config.ts`: Configuración de Vitest
- `src/test/setup.ts`: Configuración inicial de las pruebas
- `tsconfig.json`: Tipos de TypeScript para testing

## Notas

- Los mocks de `axios` y `sweetalert2` están configurados en `App.test.tsx`
- Las pruebas utilizan `userEvent` para simular interacciones del usuario
- Se utiliza `waitFor` para esperar actualizaciones asíncronas del DOM
