import api from "../../client";

const VerifyLogin = (data: any) => {
    return api.auth.verifyLogin(data);
};

export default VerifyLogin;