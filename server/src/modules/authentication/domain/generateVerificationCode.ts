// generate 6 digit code for verification

export const generateVerificationCode = (): string => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  return code;
};
