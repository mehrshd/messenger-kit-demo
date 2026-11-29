import api from "../../../client";

const deleteAccount = async (): Promise<void> => {
  await api.auth.deleteAccount();
};

export default deleteAccount