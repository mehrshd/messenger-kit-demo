
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    LoaderCircle,
    Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import AccountCard from "../../../../core/design/accountCard";
import {
    Accounts,
    SwitchAccount,
    LogoutAccount
} from "../../../../core/services/api/accounts/switchAccs";

const AccountSwitcher = () => {
    const navigate = useNavigate();

    const [accounts, setAccounts] = useState([]);
    const [activeAccountId, setActiveAccountId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busyAccountId, setBusyAccountId] = useState(null);
    const [error, setError] = useState("");

    const loadAccounts = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await Accounts();

            const accountData = result?.data;

            const accountList = Array.isArray(accountData?.accounts)
                ? accountData.accounts
                : [];

            setAccounts(accountList);

            setActiveAccountId(
                accountData?.activeAccountId ?? null
            );
        } catch (err) {
            setError(
                err?.message || "Failed to load accounts"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAccounts();
    }, []);

    // Switch Account
    const handleSwitchAccount = async (account) => {
        try {
            setBusyAccountId(account.id);
            setError("");

            await SwitchAccount(Number(account.id));

            // سرور active_account را تغییر داده است.
            // صفحه را مجدداً بارگذاری می‌کنیم تا اطلاعات حساب جدید دریافت شود.
            window.location.reload();

            return true;
        } catch (err) {
            setError(
                err?.message || "Failed to switch account"
            );

            return false;
        } finally {
            setBusyAccountId(null);
        }
    };

    // Logout Account
    const handleLogoutAccount = async (account) => {
        try {
            setBusyAccountId(account.id);
            setError("");

            const wasActive =
                Number(account.id) === Number(activeAccountId);

            const result = await LogoutAccount(
                Number(account.id)
            );

            const data = result?.data;

            const remainingAccounts = Array.isArray(data?.accounts)
                ? data.accounts
                : [];

            setAccounts(remainingAccounts);

            setActiveAccountId(
                data?.activeAccountId ?? null
            );

            if (remainingAccounts.length === 0) {
                navigate("/login", { replace: true });
                return true;
            }

            // اگر حساب فعال خارج شده باشد، سرور حساب دیگری را فعال کرده.
            if (wasActive) {
                window.location.reload();
            }

            return true;
        } catch (err) {
            setError(
                err?.message || "Failed to logout account"
            );

            return false;
        } finally {
            setBusyAccountId(null);
        }
    };

    return (
        <div>
            {/* Back Button */}
            <button
                type="button"
                onClick={() => navigate("/Dashboard/settings")}
                className="
                    z-40 ml-6 mt-6 mb-5
                    flex h-10 w-10 shrink-0
                    cursor-pointer items-center justify-center
                    rounded-xl border border-white/8
                    bg-white/4 text-zinc-400
                    transition-colors duration-200
                    hover:bg-white/[0.07] hover:text-white
                "
            >
                <ArrowLeft size={18} />
            </button>

            <div className="min-h-screen p-4">
                <div className="mx-auto w-full max-w-2xl">

                    {/* Header */}
                    <div>
                        <h1 className="text-xl font-semibold text-white md:text-2xl">
                            Accounts
                        </h1>

                        <p className="mt-1 text-sm text-zinc-500">
                            Switch between your accounts
                        </p>
                    </div>

                    {/* Error */}
                    {error && !busyAccountId && (
                        <div className="
                            mt-5 rounded-xl border border-red-500/20
                            bg-red-500/10 p-3 text-sm text-red-400
                        ">
                            {error}
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className="
                            flex h-48 items-center justify-center
                            gap-3 text-sm text-zinc-500
                        ">
                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />
                            Loading accounts...
                        </div>
                    ) : accounts.length === 0 ? (

                        /* Empty State */
                        <div className="
                            mt-8 flex flex-col items-center
                            justify-center rounded-2xl
                            border border-white/[0.07]
                            bg-white/[0.025] px-5 py-12
                            text-center
                        ">
                            <div className="
                                flex h-14 w-14 items-center
                                justify-center rounded-2xl
                                bg-white/[0.05] text-zinc-500
                            ">
                                <Users size={25} />
                            </div>

                            <h3 className="mt-4 font-medium text-white">
                                No accounts found
                            </h3>

                            <p className="mt-1 text-sm text-zinc-500">
                                Log in to another account to add it here.
                            </p>
                        </div>

                    ) : (

                        /* Accounts List */
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.4,
                                ease: [0.25, 0.1, 0.25, 1]
                            }}
                            className="
                                mt-5 flex max-h-[480px]
                                flex-col gap-3 overflow-y-auto
                                pr-1
                            "
                        >
                            {accounts.map((account) => (
                                <AccountCard
                                    key={account.id}
                                    account={account}
                                    isActive={
                                        Number(account.id) ===
                                        Number(activeAccountId)
                                    }
                                    onSwitch={handleSwitchAccount}
                                    onLogout={handleLogoutAccount}
                                    busy={
                                        busyAccountId !== null &&
                                        Number(busyAccountId) ===
                                        Number(account.id)
                                    }
                                    error={error}
                                />
                            ))}
                        </motion.div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default AccountSwitcher;
