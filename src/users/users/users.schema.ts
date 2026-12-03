import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({timestamps:true})

export class User{
    @Prop({required:true,trim:true})
    fullname:string;

    @Prop({required:true,trim:true,unique:true})
    email:string;

    @Prop({required:true,trim:true})
    phone:string;

    @Prop({required:true,trim:true})
    password:string;

    @Prop({required:true,default:'user'})
    role:string;
}

export const UserSchema = SchemaFactory.createForClass(User);

