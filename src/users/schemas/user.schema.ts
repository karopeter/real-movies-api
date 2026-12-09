import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Role } from '../../auth/role.enum.js';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  // Select: false keep the hash out of normal query results
  @Prop({ required: true, select: false })
  password: string;

  // Role field 
  @Prop({ type: String, enum: Object.values(Role), default: Role.User })
  role: Role;
}

export const UserSchema = SchemaFactory.createForClass(User);