
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // USER REGISTRATION
  async register(registerDto: RegisterDto) {
    const { fullname, email, phone, password } = registerDto;

    const normalizedEmail = email.toLowerCase().trim();

    // 1. Check existing email
    const existingUser =
      await this.usersService.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // 2. Check existing phone
    const existingPhone =
      await this.usersService.findByPhone(phone);

    if (existingPhone) {
      throw new ConflictException('Phone number already registered');
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 4. Create user
    const user = await this.usersService.create({
      fullname,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: 'user',
    });

    // 5. Return response
    return {
      message: 'Registration successful',
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    };
  }

  // USER LOGIN
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Find user
    const user = await this.usersService.findByEmail(
      email.toLowerCase().trim(),
    );

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Generate JWT payload
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    // 4. Generate access token
    const accessToken = await this.jwtService.signAsync(payload);

    // 5. Return response
    return {
      message: 'Login successful',
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    };
  }
}
