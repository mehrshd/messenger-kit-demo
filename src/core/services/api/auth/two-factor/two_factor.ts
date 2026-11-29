import api from "../../client";

const GetSecurityProfile = () => {
    return api.auth.getProfile();
};

const TwoFactor = (enabled: boolean) => {
    return api.auth.updateTwoFactor({enabled});
}

export {TwoFactor, GetSecurityProfile}