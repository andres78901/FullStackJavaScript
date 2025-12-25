import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PermissionDocument = Permission & Document;

/**
 * Schema para el modelo Permission
 * 
 * Representa un permiso del sistema que puede ser asignado a roles
 */
@Schema({ timestamps: true })
export class Permission {
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ default: true })
  active: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);
