import api from "../../client";

const updateProfile = async (data: FormData) => {
    return api.auth.updateProfile(data)
}

export default updateProfile