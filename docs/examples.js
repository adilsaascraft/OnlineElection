
export const examples = {
  // Admin
  registerAdmin: {
    name: "Asif Khan",
    email: "admin@example.com",
    mobile: "+919876543210",
  },

  emailOtpRequest: {
    email: "admin@example.com",
  },

  mobileOtpRequest: {
    mobile: "+919876543210",
  },

  emailOtpVerify: {
    email: "admin@example.com",
    otp: "123456",
  },

  mobileOtpVerify: {
    mobile: "+919876543210",
    otp: "123456",
  },

  // User
  registerUser: {
    name: "Rahul Sharma",
    email: "rahul@example.com",
    mobile: "+919876543210",
    membershipNumber: "MEM-2026-001",
  },

  userEmailOtpRequest: {
    email: "rahul@example.com",
    membershipNumber: "MEM-2026-001",
  },

  userMobileOtpRequest: {
    mobile: "+919876543210",
    membershipNumber: "MEM-2026-001",
  },

  userEmailOtpVerify: {
    email: "rahul@example.com",
    membershipNumber: "MEM-2026-001",
    otp: "123456",
  },

  userMobileOtpVerify: {
    mobile: "+919876543210",
    membershipNumber: "MEM-2026-001",
    otp: "123456",
  },
};

export default examples;
