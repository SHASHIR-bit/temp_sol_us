const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const { generateToken } = require('../middleware/auth');
const crypto = require('crypto');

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

    let user;
    if (role === 'admin') {
      user = await Admin.findOne({ email: email.toLowerCase() });
    } else {
      user = await Employee.findOne({ email: email.toLowerCase() });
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

    // In production, send email. For now, return token in response
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}?role=${role}`;

    // TODO: Implement email sending with nodemailer
    // For development, we return the reset URL
    res.json({
      message: 'Password reset link has been generated',
      resetUrl // Remove this in production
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
