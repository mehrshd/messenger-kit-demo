import api from "../../../client";

type SendEmail = {
  email: string;
};
type VerifyRecoveryCodeInput = {
  code: string;
};
type ResetPasswordInput = {
  newPassword: string;
};

const forgotPassword = async (sendEmail: SendEmail) => {
    return api.auth.forgotPassword(sendEmail)
}

const sendRecoveryCode = async (sendEmail: SendEmail) => {
    return api.auth.sendRecoveryCode(sendEmail)
}

const verifyRecoveryCode = async (code: VerifyRecoveryCodeInput) => {
    return api.auth.verifyRecoveryCode(code)
}

const resetPassword = async (newPassword: ResetPasswordInput) => {
    return api.auth.resetPassword(newPassword)
}

export {
  forgotPassword,
  sendRecoveryCode,
  verifyRecoveryCode,
  resetPassword
}