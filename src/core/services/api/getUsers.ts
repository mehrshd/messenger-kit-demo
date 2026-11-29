import api from "./client";

const getUsers = async () => {
    return api.auth.getUsers()
}

export default getUsers