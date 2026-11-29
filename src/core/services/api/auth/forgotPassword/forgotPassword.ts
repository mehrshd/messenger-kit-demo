import api from "../../client";

const ForgotPass_Email = (email: string) => {
    return api.auth.forgotPassword({ email });
};

const ForgotPass_RecoveryCode = () => {
    return api.auth.sendRecoveryCode();
};

const ForgotPass_Code = (code: string) => {
    return api.auth.verifyRecoveryCode({ code });
};

const ForgotNewPassWord = (newPass: string) => {
    return api.auth.resetPassword({
        newPassword: newPass
    });
};

export {
    ForgotPass_Email,
    ForgotPass_Code,
    ForgotNewPassWord,
    ForgotPass_RecoveryCode
};