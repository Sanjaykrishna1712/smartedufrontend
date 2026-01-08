// utils/passwordUtils.ts
import bcrypt from 'bcryptjs';
// utils/passwordUtils.ts

// Simple hash function without bcrypt (for client-side use)
export const hashPassword = async (password: string): Promise<string> => {
  try {
    // Convert password to Uint8Array
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    
    // Hash using SHA-256
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    
    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw error;
  }
};

// For password verification (server-side only)
export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  try {
    const hash = await hashPassword(password);
    return hash === hashedPassword;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
};

// Generate a secure password
export const generatePassword = (length = 12): string => {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  // Ensure at least one of each required character type
  const requirements = [
    'abcdefghijklmnopqrstuvwxyz', // lowercase
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ', // uppercase
    '0123456789', // digits
    '!@#$%^&*' // special
  ];
  
  // Add one character from each requirement
  requirements.forEach(chars => {
    password += chars[Math.floor(Math.random() * chars.length)];
  });
  
  // Fill the rest with random characters
  for (let i = password.length; i < length; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};