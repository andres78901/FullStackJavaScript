/**
 * Script para agregar el permiso "email.send" a los roles admin y root
 * 
 * Uso:
 * npx ts-node scripts/add-email-permission.ts
 * 
 * O compilar y ejecutar:
 * npm run build
 * node dist/scripts/add-email-permission.js
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { Model } from 'mongoose';
import { Role, RoleDocument } from '../src/models/role.schema';
import { getModelToken } from '@nestjs/mongoose';

async function addEmailPermission() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  try {
    const roleModel = app.get<Model<RoleDocument>>(getModelToken(Role.name));

    // Permiso a agregar
    const emailPermission = 'email.send';

    // Roles a los que agregar el permiso
    const rolesToUpdate = ['admin', 'root'];

    console.log('🔍 Buscando roles para agregar el permiso email.send...\n');

    for (const roleName of rolesToUpdate) {
      const role = await roleModel.findOne({ name: roleName }).exec();

      if (!role) {
        console.log(`❌ Rol "${roleName}" no encontrado. Saltando...`);
        continue;
      }

      // Verificar si el permiso ya existe
      if (role.permissions && role.permissions.includes(emailPermission)) {
        console.log(`✅ El rol "${roleName}" ya tiene el permiso "${emailPermission}"`);
        continue;
      }

      // Agregar el permiso
      const updatedPermissions = role.permissions 
        ? [...role.permissions, emailPermission]
        : [emailPermission];

      await roleModel.updateOne(
        { _id: role._id },
        { $set: { permissions: updatedPermissions } }
      ).exec();

      console.log(`✅ Permiso "${emailPermission}" agregado al rol "${roleName}"`);
      console.log(`   Permisos actuales: ${updatedPermissions.join(', ')}\n`);
    }

    console.log('✨ Proceso completado exitosamente');

  } catch (error) {
    console.error('❌ Error al agregar permisos:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

// Ejecutar el script
addEmailPermission()
  .then(() => {
    console.log('🎉 Script finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });
