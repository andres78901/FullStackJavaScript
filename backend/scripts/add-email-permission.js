/**
 * Script para agregar el permiso "email.send" a los roles admin y root
 * Versión JavaScript para ejecutar directamente con Node.js usando Mongoose
 * 
 * Uso:
 * npm run add-email-permission
 * o
 * node scripts/add-email-permission.js
 * 
 * Nota: Asegúrate de tener las variables de entorno configuradas (MONGODB_URI)
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pruebasnestjs';
const emailPermission = 'email.send';
const rolesToUpdate = ['admin', 'root'];

// Esquema simplificado para Role
const roleSchema = new mongoose.Schema({
  name: String,
  description: String,
  permissions: [String],
  active: Boolean,
}, { collection: 'roles', strict: false });

const Role = mongoose.model('Role', roleSchema);

async function addEmailPermission() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB\n');

    console.log(`🔍 Buscando roles para agregar el permiso "${emailPermission}"...\n`);

    for (const roleName of rolesToUpdate) {
      const role = await Role.findOne({ name: roleName });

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

      role.permissions = updatedPermissions;
      await role.save();

      console.log(`✅ Permiso "${emailPermission}" agregado al rol "${roleName}"`);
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
addEmailPermission()
  .then(() => {
    console.log('🎉 Script finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });
