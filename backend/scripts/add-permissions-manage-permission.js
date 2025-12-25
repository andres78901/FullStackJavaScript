/**
 * Script para agregar el permiso "permissions.manage" a los roles admin y root
 * Versión JavaScript para ejecutar directamente con Node.js usando Mongoose
 * 
 * Uso:
 * npm run add-permissions-manage-permission
 * o
 * node scripts/add-permissions-manage-permission.js
 * 
 * Nota: Asegúrate de tener las variables de entorno configuradas (MONGODB_URI)
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pruebasnestjs';
const permissionToAdd = 'permissions.manage';
const rolesToUpdate = ['admin', 'root'];

// Esquema simplificado para Role
const roleSchema = new mongoose.Schema({
  name: String,
  description: String,
  permissions: [String],
  active: Boolean,
}, { collection: 'roles', strict: false });

const Role = mongoose.model('Role', roleSchema);

async function addPermissionsManagePermission() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB\n');

    console.log(`🔍 Buscando roles para agregar el permiso "${permissionToAdd}"...\n`);

    for (const roleName of rolesToUpdate) {
      const role = await Role.findOne({ name: roleName });

      if (!role) {
        console.log(`⚠️  Rol "${roleName}" no encontrado. Saltando...`);
        continue;
      }

      // Verificar si el permiso ya existe
      if (role.permissions && role.permissions.includes(permissionToAdd)) {
        console.log(`✅ El rol "${roleName}" ya tiene el permiso "${permissionToAdd}"`);
        continue;
      }

      // Agregar el permiso
      const updatedPermissions = role.permissions 
        ? [...role.permissions, permissionToAdd]
        : [permissionToAdd];

      role.permissions = updatedPermissions;
      await role.save();

      console.log(`✅ Permiso "${permissionToAdd}" agregado al rol "${roleName}"`);
      console.log(`   Permisos actuales: ${updatedPermissions.join(', ')}\n`);
    }

    console.log('✨ Proceso completado exitosamente');

  } catch (error) {
    console.error('❌ Error al agregar permisos:', error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('🔌 Conexión cerrada');
    }
  }
}

// Ejecutar el script
addPermissionsManagePermission()
  .then(() => {
    console.log('🎉 Script finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });
