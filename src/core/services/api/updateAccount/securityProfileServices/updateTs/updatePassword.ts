import api from "../../../client";

type UpdatePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

const updatePassword = async (newPass:UpdatePasswordInput) => {
    return api.auth.updatePassword(newPass)
}

export default updatePassword