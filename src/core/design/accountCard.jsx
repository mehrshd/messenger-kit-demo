
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    UserRound,
    ArrowRightLeft,
    LogOut,
    X,
    ShieldCheck
} from "lucide-react";

const AccountCard = ({
    account,
    isActive,
    onSwitch,
    onLogout,
    busy = false,
    error = ""
}) => {
    const [menuOpen, setMenuOpen] = useState(false);

    const fullname =
        account.fullname ||
        account.username ||
        account.email ||
        "Account";

    const avatar = account.avatar;
    const initial = fullname.charAt(0).toUpperCase();

    const handleSwitch = async () => {
        const success = await onSwitch(account);

        if (success) {
            setMenuOpen(false);
        }
    };

    const handleLogout = async () => {
        const success = await onLogout(account);

        if (success) {
            setMenuOpen(false);
        }
    };

    return (
        <>
            {/* Account Card */}
            <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMenuOpen(true)}
                className="
                    flex w-full items-center gap-4
                    rounded-2xl border border-white/[0.07]
                    bg-white/[0.035] p-4 text-left
                    transition-all duration-200
                    hover:border-white/[0.14]
                    hover:bg-white/[0.07]
                "
            >
                <div className="
                    flex h-12 w-12 shrink-0 items-center
                    justify-center overflow-hidden rounded-2xl
                    border border-white/10 bg-indigo-500/10
                    text-lg font-semibold text-indigo-300
                ">
                    {avatar ? (
                        <img
                            src={avatar}
                            alt={fullname}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        initial
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="truncate font-medium text-white">
                            {fullname}
                        </h3>

                        {isActive && (
                            <span className="
                                shrink-0 rounded-full
                                bg-emerald-500/10 px-2 py-0.5
                                text-[10px] font-medium text-emerald-400
                            ">
                                Active
                            </span>
                        )}
                    </div>

                    <p className="mt-1 truncate text-xs text-zinc-500">
                        {account.email}
                    </p>

                    {account.role && (
                        <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-600">
                            {account.role}
                        </p>
                    )}
                </div>

                <ArrowRightLeft
                    size={18}
                    className="shrink-0 text-zinc-500"
                />
            </motion.button>

            {/* Account Action Menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !busy && setMenuOpen(false)}
                        className="
                            fixed inset-0 z-[100]
                            flex items-center justify-center
                            bg-black/65 p-5
                            backdrop-blur-md
                        "
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 12 }}
                            transition={{ duration: 0.2 }}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Account actions"
                            onClick={(event) => event.stopPropagation()}
                            className="
                                w-full max-w-sm overflow-hidden
                                rounded-3xl border border-white/10
                                bg-[#111318] p-5 shadow-2xl
                            "
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">
                                        Account options
                                    </h2>

                                    <p className="mt-1 text-xs text-zinc-500">
                                        Manage this account
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => setMenuOpen(false)}
                                    className="
                                        rounded-xl p-2 text-zinc-500
                                        transition hover:bg-white/10
                                        hover:text-white
                                    "
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Selected Account */}
                            <div className="
                                mt-5 flex items-center gap-3
                                rounded-2xl border border-white/[0.07]
                                bg-white/[0.035] p-3
                            ">
                                <div className="
                                    flex h-11 w-11 items-center
                                    justify-center overflow-hidden rounded-xl
                                    bg-indigo-500/10 font-semibold text-indigo-300
                                ">
                                    {avatar ? (
                                        <img
                                            src={avatar}
                                            alt={fullname}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        initial
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-white">
                                        {fullname}
                                    </p>

                                    <p className="truncate text-xs text-zinc-500">
                                        {account.email}
                                    </p>
                                </div>

                                {isActive && (
                                    <ShieldCheck
                                        size={19}
                                        className="text-emerald-400"
                                    />
                                )}
                            </div>

                            {/* Action Error */}
                            {error && (
                                <div className="
                                    mt-4 rounded-xl border border-red-500/20
                                    bg-red-500/10 p-3 text-xs text-red-400
                                ">
                                    {error}
                                </div>
                            )}

                            {/* Switch */}
                            <button
                                type="button"
                                disabled={busy}
                                onClick={handleSwitch}
                                className="
                                    mt-5 flex w-full items-center gap-3
                                    rounded-xl border border-indigo-400/10
                                    bg-indigo-500/10 p-3.5
                                    text-left text-sm font-medium text-indigo-300
                                    transition hover:bg-indigo-500/20
                                    disabled:cursor-not-allowed disabled:opacity-50
                                "
                            >
                                <ArrowRightLeft size={18} />

                                <span className="flex-1">
                                    {isActive
                                        ? "Select this account"
                                        : "Switch to this account"}
                                </span>
                            </button>

                            {/* Logout */}
                            <button
                                type="button"
                                disabled={busy}
                                onClick={handleLogout}
                                className="
                                    mt-2 flex w-full items-center gap-3
                                    rounded-xl border border-red-500/10
                                    bg-red-500/[0.06] p-3.5
                                    text-left text-sm font-medium text-red-400
                                    transition hover:bg-red-500/[0.13]
                                    disabled:cursor-not-allowed disabled:opacity-50
                                "
                            >
                                <LogOut size={18} />

                                <span className="flex-1">
                                    Log out
                                </span>
                            </button>

                            {busy && (
                                <p className="mt-3 text-center text-xs text-zinc-500">
                                    Processing...
                                </p>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AccountCard;
