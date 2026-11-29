import api from "../client";

const getProfile = async () => {
  console.log("PROFILE TS LOADED");
  return api.auth.getProfile();
};

export default getProfile;