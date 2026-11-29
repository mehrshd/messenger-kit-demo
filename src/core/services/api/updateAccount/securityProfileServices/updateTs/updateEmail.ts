import api from "../../../client";

type UpdateEmailInput = {
  newEmail: string;
};
type VerifyUpdateEmailInput = {
  code: string;
};

const updateEmail = async (newEmail:UpdateEmailInput) => {
    return api.auth.updateEmail(newEmail)
}

const verifyUpdateEmail = async (code:VerifyUpdateEmailInput) => {
    return api.auth.verifyUpdateEmail(code)
}

export {
    updateEmail,
    verifyUpdateEmail
}