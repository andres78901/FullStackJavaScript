import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

export interface UserDocument extends User, Document {
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt?: Date;
  updatedAt?: Date;
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, index: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  refreshToken?: string;

  @Prop({ type: Types.ObjectId, ref: 'Role', default: null })
  roleId?: Types.ObjectId;

  @Prop({ default: true })
  active: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Método estático para hashear contraseñas
UserSchema.statics.hashPassword = async function (
  password: string,
): Promise<string> {
  const saltRounds = 10;

  return await bcrypt.hash(password, saltRounds);
};

// Método de instancia para comparar contraseñas
UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-member-access
  return await bcrypt.compare(candidatePassword, this.password);
};

// Pre-save hook para hashear la contraseña antes de guardar
// En Mongoose 9, los hooks no usan el callback 'next', solo retornan una promesa
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const saltRounds = 10;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  this.password = await bcrypt.hash(this.password, saltRounds);
});
