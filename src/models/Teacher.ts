import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface ITeacher extends Document {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  subject: string;
  classes: string[];
  status: 'active' | 'inactive';
  joinDate: Date;
  qualifications: string[];
  experience: number;
  address?: string;
  dateOfBirth?: Date;
  emergencyContact?: string;
  profileImage?: string;
  gender?: 'male' | 'female' | 'other';
  bloodGroup?: string;
  designation?: string;
  department?: string;
  salary?: number;
  accountNumber?: string;
  bankName?: string;
  role: 'teacher' | 'admin' | 'supervisor';
  lastLogin?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  
  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const TeacherSchema: Schema = new Schema({
  employeeId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  classes: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  joinDate: {
    type: Date,
    required: true
  },
  qualifications: [{
    type: String,
    trim: true
  }],
  experience: {
    type: Number,
    default: 0,
    min: 0
  },
  address: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date
  },
  emergencyContact: {
    type: String,
    trim: true
  },
  profileImage: {
    type: String,
    default: ''
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', '']
  },
  designation: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  salary: {
    type: Number,
    min: 0
  },
  accountNumber: {
    type: String,
    trim: true
  },
  bankName: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    enum: ['teacher', 'admin', 'supervisor'],
    default: 'teacher'
  },
  lastLogin: {
    type: Date
  },
  resetPasswordToken: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.resetPasswordToken;
      delete ret.resetPasswordExpires;
      return ret;
    }
  }
});

// Hash password before saving
TeacherSchema.pre('save', async function(next) {
  const teacher = this as ITeacher;
  
  // Auto-generate employee ID if new
  if (teacher.isNew) {
    const TeacherModel = mongoose.model('Teacher');
    const count = await TeacherModel.countDocuments();
    const year = new Date().getFullYear();
    teacher.employeeId = `T${year}${(count + 1).toString().padStart(4, '0')}`;
  }
  
  // Only hash the password if it's modified (or new)
  if (!teacher.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    teacher.password = await bcrypt.hash(teacher.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare password
TeacherSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<ITeacher>('Teacher', TeacherSchema);