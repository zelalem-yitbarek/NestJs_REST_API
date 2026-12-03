
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, HydratedDocument } from 'mongoose';

import { User } from './users/users.schema.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  // CREATE USER
  async create(userData: {
    fullname: string;
    email: string;
    phone: string;
    password: string;
    role?: string;
  }): Promise<HydratedDocument<User>> {
    const createdUser = new this.userModel({
      ...userData,
      email: userData.email.toLowerCase().trim(),
    });

    return createdUser.save();
  }

  // FIND USER BY EMAIL
  async findByEmail(email: string): Promise<HydratedDocument<User> | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .exec();
  }

  // FIND USER BY PHONE
  async findByPhone(phone: string): Promise<HydratedDocument<User> | null> {
    return this.userModel.findOne({ phone }).exec();
  }

  // FIND USER BY ID
  async findById(id: string): Promise<HydratedDocument<User> | null> {
    return this.userModel.findById(id).exec();
  }

  // GET ALL USERS
  async findAll(): Promise<HydratedDocument<User>[]> {
    return this.userModel.find().exec();
  }

  // DELETE USER
  async delete(id: string): Promise<HydratedDocument<User> | null> {
    return this.userModel.findByIdAndDelete(id).exec();
  }
}
