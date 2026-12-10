const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const { generateToken } = require('../middleware/auth');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Login (Admin or Employee)
exports.login = async (req, res) => {
  try {
    let { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const lowerInput = email.toLowerCase().trim();
    let user = null;
    let actualRole = role;

    // 1. Try specified role first
    if (role === 'admin') {
      user = await Admin.findOne({ email: lowerInput });
    } else if (role === 'employee') {
      user = await Employee.findOne({
        $or: [
          { email: lowerInput },
          { employeeId: lowerInput.toUpperCase() }
        ]
      });
    }

    // 2. If not found in selected role, auto-detect across both roles
    if (!user) {
      const adminCandidate = await Admin.findOne({ email: lowerInput });
      if (adminCandidate) {
        user = adminCandidate;
        actualRole = 'admin';
      } else {
        const empCandidate = await Employee.findOne({
          $or: [
            { email: lowerInput },
            { employeeId: lowerInput.toUpperCase() }
          ]
        });
        if (empCandidate) {
          user = empCandidate;
          actualRole = 'employee';
        }
      }
    }

    if (!user) {
      return res.status(404).json({ message: 'Account not found with this email or ID' });
    }

    if (actualRole === 'employee' && user.status === 'InActive') {
      return res.status(403).json({ message: 'Account is inactive. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Please verify your password.' });
    }

    const tokenPayload = {
      id: user._id || user.id,
      email: user.email,
      role: actualRole,
      ...(actualRole === 'employee' && { employeeId: user.employeeId })
    };

    const token = generateToken(tokenPayload);

    const userData = actualRole === 'admin'
      ? { id: user._id || user.id, name: user.name, email: user.email, role: 'admin' }
      : {
          id: user._id || user.id,
          employeeId: user.employeeId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          designation: user.designation,
          role: 'employee',
          profileUpdated: user.profileUpdated
        };

    res.json({ token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email, role } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail) {
      return res.status(400).json({ message: 'Please provide your email address' });
    }

    let actualRole = role === 'admin' ? 'admin' : 'employee';
    let user = actualRole === 'admin'
      ? await Admin.findOne({ email: cleanEmail })
      : await Employee.findOne({ email: cleanEmail });

    // Auto-detect across roles if user left dropdown on default
    if (!user) {
      if (actualRole === 'employee') {
        const adminCandidate = await Admin.findOne({ email: cleanEmail });
        if (adminCandidate) {
          user = adminCandidate;
          actualRole = 'admin';
        }
      } else {
        const empCandidate = await Employee.findOne({ email: cleanEmail });
        if (empCandidate) {
          user = empCandidate;
          actualRole = 'employee';
        }
      }
    }

    if (!user) {
      return res.status(404).json({ message: 'No account found with that email' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    const resetPath = `/reset-password/${resetToken}?role=${actualRole}`;
    const reqOrigin = req.get('origin') || `${req.protocol}://${req.get('host')}`;
    const basePortalOrigin = process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '')
      : (process.env.NODE_ENV === 'production' || req.get('referer')?.includes('/portal')
        ? `${reqOrigin}/portal`
        : reqOrigin);
    const resetUrl = `${basePortalOrigin}${resetPath}`;

    const hasSmtp =
      process.env.EMAIL_USER &&
      process.env.EMAIL_PASS &&
      !process.env.EMAIL_USER.includes('your_email') &&
      !process.env.EMAIL_PASS.includes('your_app_password');

    if (hasSmtp) {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      await transporter.sendMail({
        from: `"Solvency Portal" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Reset Your Solvency Portal Password',
        html: `<p>Click the link below to set your new password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
      });

      return res.json({
        message: 'Password reset link has been sent to your email.',
        emailSent: true
      });
    }

    res.json({
      message: 'Password reset link generated! Use the button below to create your new password.',
      resetPath,
      resetUrl,
      emailSent: false
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, role } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    let user;
    const query = {
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    };

    if (role === 'admin') {
      user = await Admin.findOne(query);
    } else {
      user = await Employee.findOne(query);
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Change Password (authenticated)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { id, role } = req.user;

    let user;
    if (role === 'admin') {
      user = await Admin.findById(id);
    } else {
      user = await Employee.findById(id);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current user
exports.getMe = async (req, res) => {
  try {
    const { id, role } = req.user;

    let user;
    if (role === 'admin') {
      user = await Admin.findById(id);
    } else {
      user = await Employee.findById(id);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordExpire;

    res.json({ user: { ...userObj, role } });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
