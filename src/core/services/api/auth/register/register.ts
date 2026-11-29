import api from "../../client";

type RegisterData = {
  name: string;
  email: string;
  password: string;
}

const register = async (data: RegisterData) => {
  return api.auth.register(data);
}

const verifyRegister = async(code:number) => {
  return api.auth.verifyRegister(code)
}

export {register, verifyRegister};