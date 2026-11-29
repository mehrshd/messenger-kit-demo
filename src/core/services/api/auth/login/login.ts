import api from '../../client';

type LoginData = {
    identifier: string;
    password: string;
};

const LoginRes = async (data:LoginData) => {
    return api.auth.login(data);
};

export default LoginRes;