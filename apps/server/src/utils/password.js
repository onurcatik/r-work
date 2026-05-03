export const passwordPolicy = {
  minLength: 8,
  requiresUppercase: true,
  requiresLowercase: true,
  requiresNumber: true
};

export const isStrongPassword = (password) => {
  if (!password || password.length < passwordPolicy.minLength) {
    return false;
  }

  return /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
};
