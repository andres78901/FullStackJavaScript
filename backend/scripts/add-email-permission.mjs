/**
 * Script para agregar el permiso "email.send" a los roles admin y root
 * Versión JavaScript (mjs) para ejecutar directamente con Node.js
 * 
 * Uso:
 * node scripts/add-email-permission.mjs
 * 
 * Nota: Asegúrate de tener las variables de entorno configuradas (MONGODB_URI)
 */

import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pruebasnestjs';
const emailPermission = 'email.send';
const rolesToUpdate = ['admin', 'root'];

async function addEmailPermission() {
  let client;

  try {
    console.log('🔌 Conectando a MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('✅ Conectado a MongoDB\n');

    const db = client.db();
    const rolesCollection = db.collection('roles');

    console.log(`🔍 Buscando roles para agregar el permiso "${emailPermission}"...\n`);

    for (const roleName of rolesToUpdate) {
      const role = await rolesCollection.findOne({ name: roleName });

      if (!role) {
        console.log(`⚠️  Rol "${roleName}" no encontrado. Saltando...`);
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

      await rolesCollection.updateOne(
        { _id: role._id },
        { $set: { permissions: updatedPermissions } }
      );

      console.log(`✅ Permiso "${emailPermission}" agregado al rol "${roleName}"`);
      console.log(`   Permisos actuales: ${updatedPermissions.join(', ')}\n`);
    }

    console.log('✨ Proceso completado exitosamente');

  } catch (error) {
    console.error('❌ Error al agregar permisos:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 Conexión cerrada');
    }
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
