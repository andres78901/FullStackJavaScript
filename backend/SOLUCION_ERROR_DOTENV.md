# 🔧 Solución: Error "Cannot find module 'dotenv'"

## 🔴 Error

```
src/main.ts:8:25 - error TS2307: Cannot find module 'dotenv' or its corresponding type declarations.
```

## ✅ Solución Rápida

He modificado el código para usar `require` en lugar de `import`, pero **todavía necesitas instalar las dependencias**.

### Opción 1: Instalar dependencias (Recomendado)

Ejecuta en tu terminal:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm install
```

Esto instalará todas las dependencias faltantes, incluyendo `dotenv` y `axios`.

### Opción 2: Si tienes problemas de permisos con npm

Si ves errores de permisos como `EPERM`, ejecuta primero:

```bash
sudo chown -R 501:20 "/Users/andreslopez/.npm"
```

Luego instala las dependencias:

```bash
npm install
```

### Opción 3: Instalar solo las dependencias faltantes

Si solo quieres instalar las dependencias específicas:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm install dotenv axios
```

## 🔄 Después de Instalar

Una vez instaladas las dependencias:

1. **Reinicia el backend** si está corriendo:
   ```bash
   # Detén el proceso actual (Ctrl+C)
   # Luego reinicia:
   npm run start:dev
   ```

2. **Verifica que no haya más errores** de TypeScript

## 📋 Verificación

Para verificar que las dependencias están instaladas:

```bash
npm list dotenv axios
```

Deberías ver ambas dependencias listadas.

## ⚠️ Nota

He modificado temporalmente `main.ts` para usar `require` en lugar de `import`, lo cual debería funcionar incluso si `dotenv` no está instalado como módulo ES. Sin embargo, **debes instalar las dependencias** para que el código funcione correctamente en producción.
