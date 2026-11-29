import api from "../client";

const Accounts = () => {
    console.log("Accounts API:", api.accounts);
console.log("Client methods:", Object.keys(api));
    return api.accounts.list();
};

const SwitchAccount = (id: number) => {
    return api.accounts.switch(id);
};

const LogoutAccount = (id: number) => {
    return api.accounts.logout(id);
};

export {
    Accounts,
    SwitchAccount,
    LogoutAccount
};