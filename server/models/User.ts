import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  loginHistory: {
    loginAt: Date;
    logoutAt?: Date;
  }[];
}

const userSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  loginHistory: [{
    loginAt: {
      type: Date,
      required: true,
    },
    logoutAt: {
      type: Date,
    },
  }],
}, {
  timestamps: true,
});

export default mongoose.model<IUser>('User', userSchema);
