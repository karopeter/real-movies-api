import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema.js';
import { Role } from '../auth/role.enum.js';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private userModel: Model<User>) {}

    findByEmail(email: string) {
        // + bring the password back, only for login checks
        return this.userModel.findOne({ email }).select('+password').exec();
    }

    create(data: { name: string; email: string; password: string; role?: Role}) {
      return this.userModel.create(data);
    }

    findById(id: string) {
      return this.userModel.findById(id).exec();
    }
}
