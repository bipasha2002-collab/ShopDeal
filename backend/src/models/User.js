import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
      maxlength: 60
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      lowercase: true,
      required: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    avatarColor: {
      type: String,
      default: '#67B2D8'
    },
    notificationPreferences: {
      priceDrop: {
        type: Boolean,
        default: true
      },
      fakeSale: {
        type: Boolean,
        default: true
      },
      newsletters: {
        type: Boolean,
        default: false
      }
    }
  },
  { timestamps: true }
);

// FIXED PRE-SAVE HOOK
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
