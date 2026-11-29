
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    ShieldCheck,
    LoaderCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import {
    updateEmail,
    verifyUpdateEmail,
} from "../../../../core/services/api/updateAccount/securityProfileServices/updateTs/updateEmail";

import updatePassword from "../../../../core/services/api/updateAccount/securityProfileServices/updateTs/updatePassword";

import {
    GetSecurityProfile,
    TwoFactor
} from "../../../../core/services/api/auth/two-factor/two_factor";

import Notification from "../../../../core/design/notification";

const readTwoFactorStatus = (response) => {
    const candidates = [
        response?.data?.two_factor_enabled,
        response?.data?.twoFactorEnabled,
        response?.data?.user?.two_factor_enabled,
        response?.data?.profile?.two_factor_enabled,
        response?.data?.data?.two_factor_enabled,
        response?.user?.two_factor_enabled,
        response?.profile?.two_factor_enabled,
        response?.two_factor_enabled
    ];

    const value = candidates.find(
        (item) => item !== undefined && item !== null
    );

    if (value === true || value === 1 || value === "1") {
        return true;
    }

    if (value === false || value === 0 || value === "0") {
        return false;
    }

    return null;
};

const SecurityProfile = () => {
    const navigate = useNavigate();

    const [activeField, setActiveField] = useState(null);
    const [verificationStep, setVerificationStep] = useState(false);

    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: ""
    });

    const [notification, setNotification] = useState({
        id: 0,
        message: "",
        type: ""
    });

    // Two Factor State
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(null);
    const [twoFactorLoading, setTwoFactorLoading] = useState(true);

    // Notification Helper
    const showNotification = (message, type = "error") => {
        setNotification((prev) => ({
            id: prev.id + 1,
            message,
            type
        }));
    };

    // Load Profile and Two Factor Status
    useEffect(() => {
        let mounted = true;

        const loadSecurityProfile = async () => {
            try {
                const result = await GetSecurityProfile();

                if (result?.success === false) {
                    throw new Error(
                        result.message || "Failed to load security profile."
                    );
                }

                const enabled = readTwoFactorStatus(result);

                if (enabled === null) {
                    throw new Error(
                        "Two-factor status was not found in profile response."
                    );
                }

                if (mounted) {
                    setTwoFactorEnabled(enabled);
                }
            } catch (error) {
                if (mounted) {
                    showNotification(
                        error.message || "Failed to load security profile."
                    );
                }
            } finally {
                if (mounted) {
                    setTwoFactorLoading(false);
                }
            }
        };

        loadSecurityProfile();

        return () => {
            mounted = false;
        };
    }, []);

    // Update Email Request
    const requestEmailMutation = useMutation({
        mutationFn: updateEmail,

        onSuccess: (data) => {
            showNotification(
                data.message,
                data.success ? "success" : "error"
            );

            if (data.success) {
                setVerificationStep(true);
            }
        },

        onError: (error) => {
            showNotification(
                error.message || "Something went wrong."
            );
        }
    });

    // Confirm Email
    const confirmEmailMutation = useMutation({
        mutationFn: verifyUpdateEmail,

        onSuccess: (data) => {
            showNotification(
                data.message,
                data.success ? "success" : "error"
            );

            if (data.success) {
                setVerificationStep(false);
                setActiveField(null);
                setEmail("");
                setCode("");
            }
        },

        onError: (error) => {
            showNotification(
                error.message || "Something went wrong."
            );
        }
    });

    // Update Password
    const updatePasswordMutation = useMutation({
        mutationFn: updatePassword,

        onSuccess: (data) => {
            showNotification(
                data.message,
                data.success ? "success" : "error"
            );

            if (data.success) {
                setActiveField(null);

                setPasswords({
                    currentPassword: "",
                    newPassword: ""
                });
            }
        },

        onError: (error) => {
            showNotification(
                error.message || "Something went wrong."
            );
        }
    });

    // Enable / Disable Two Factor Authentication
    const twoFactorMutation = useMutation({
        mutationFn: TwoFactor,

        onSuccess: (data, enabled) => {
            if (data?.success === false) {
                showNotification(
                    data.message || "Two-factor update failed.",
                    "error"
                );
                return;
            }

            const serverStatus = readTwoFactorStatus(data);

            setTwoFactorEnabled(serverStatus ?? enabled);

            showNotification(
                data?.message ||
                    `Two-factor authentication ${
                        enabled ? "enabled" : "disabled"
                    } successfully.`,
                "success"
            );
        },

        onError: (error) => {
            showNotification(
                error.message || "Failed to update two-factor authentication."
            );
        }
    });

    // Toggle Two Factor
    const handleToggleTwoFactor = () => {
        if (
            twoFactorEnabled === null ||
            twoFactorLoading ||
            twoFactorMutation.isPending
        ) {
            return;
        }

        twoFactorMutation.mutate(!twoFactorEnabled);
    };

    // Back Navigation
    const handleBack = () => {
        if (verificationStep) {
            setVerificationStep(false);
            setCode("");
            return;
        }

        if (activeField) {
            setActiveField(null);
            setEmail("");

            setPasswords({
                currentPassword: "",
                newPassword: ""
            });

            return;
        }

        navigate("/Dashboard/settings");
    };

    // Request Email
    const handleRequestEmail = (e) => {
        e.preventDefault();

        if (!email.trim()) return;

        requestEmailMutation.mutate({
            target: email.trim()
        });
    };

    // Verify Email
    const handleConfirmEmail = (e) => {
        e.preventDefault();

        if (!code.trim()) return;

        confirmEmailMutation.mutate({
            code: code.trim()
        });
    };

    // Update Password
    const handleUpdatePassword = (e) => {
        e.preventDefault();

        if (
            !passwords.currentPassword.trim() ||
            !passwords.newPassword.trim()
        ) {
            return;
        }

        updatePasswordMutation.mutate({
            currentPassword: passwords.currentPassword.trim(),
            newPassword: passwords.newPassword.trim()
        });
    };

    const isPending =
        requestEmailMutation.isPending ||
        confirmEmailMutation.isPending ||
        updatePasswordMutation.isPending ||
        twoFactorMutation.isPending;

    return (
        <main className="relative h-full overflow-hidden bg-[#060b14] text-white">

            {/* Notifications */}
            <AnimatePresence>
                {notification.message && (
                    <Notification
                        key={notification.id}
                        message={notification.message}
                        type={notification.type}
                    />
                )}
            </AnimatePresence>

            {/* Back Button */}
            <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={handleBack}
                disabled={isPending}
                className="
                    z-30 mt-6 ml-6 mb-1
                    flex h-10 w-10 shrink-0
                    cursor-pointer items-center justify-center
                    rounded-xl border border-white/8
                    bg-white/4
                    text-zinc-400
                    transition-colors duration-200
                    hover:bg-white/[0.07]
                    hover:text-white
                    disabled:pointer-events-none
                    disabled:opacity-50
                "
            >
                <ArrowLeft size={18} />
            </motion.button>

            <div className="mx-auto flex h-full w-full max-w-2xl flex-col p-4 lg:p-6">

                {/* Header */}
                <div className="pb-5">
                    <h1 className="text-md font-semibold md:text-lg lg:text-xl">
                        Security
                    </h1>

                    <p className="mt-1 text-sm text-zinc-500">
                        {
                            verificationStep
                                ? "Enter the verification code"
                                : activeField === "email"
                                    ? "Update Email"
                                    : activeField === "password"
                                        ? "Update Password"
                                        : "Manage your account security"
                        }
                    </p>
                </div>

                <AnimatePresence mode="wait">

                    {/* Security Menu */}
                    {!activeField ? (

                        <motion.div
                            key="menu"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-3"
                        >

                            {/* Update Email */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setActiveField("email")}
                                className="
                                    flex w-full cursor-pointer
                                    items-center justify-between
                                    rounded-2xl border border-white/10
                                    bg-white/[0.035] p-4
                                    text-left transition
                                    hover:bg-white/[0.06]
                                "
                            >
                                <div>
                                    <p className="text-sm font-medium text-white">
                                        Update Email
                                    </p>

                                    <p className="mt-1 text-xs text-zinc-500">
                                        Change your email address
                                    </p>
                                </div>

                                <ArrowRight
                                    size={18}
                                    className="text-zinc-500"
                                />
                            </motion.button>

                            {/* Update Password */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setActiveField("password")}
                                className="
                                    flex w-full cursor-pointer
                                    items-center justify-between
                                    rounded-2xl border border-white/10
                                    bg-white/[0.035] p-4
                                    text-left transition
                                    hover:bg-white/[0.06]
                                "
                            >
                                <div>
                                    <p className="text-sm font-medium text-white">
                                        Update Password
                                    </p>

                                    <p className="mt-1 text-xs text-zinc-500">
                                        Change your account password
                                    </p>
                                </div>

                                <ArrowRight
                                    size={18}
                                    className="text-zinc-500"
                                />
                            </motion.button>

                            {/* Two Factor Authentication */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.985 }}
                                onClick={handleToggleTwoFactor}
                                disabled={
                                    twoFactorLoading ||
                                    twoFactorEnabled === null ||
                                    twoFactorMutation.isPending
                                }
                                aria-pressed={Boolean(twoFactorEnabled)}
                                className={`
                                    flex w-full items-center justify-between
                                    rounded-2xl border p-4 text-left
                                    transition-all duration-300
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60
                                    ${
                                        twoFactorEnabled
                                            ? "border-emerald-500/20 bg-emerald-500/[0.045] hover:bg-emerald-500/[0.08]"
                                            : "border-white/10 bg-white/[0.035] hover:bg-white/[0.06]"
                                    }
                                `}
                            >
                                <div className="flex min-w-0 items-center gap-3">

                                    <div
                                        className={`
                                            flex h-11 w-11 shrink-0
                                            items-center justify-center
                                            rounded-xl border
                                            transition-colors duration-300
                                            ${
                                                twoFactorEnabled
                                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                                                    : "border-white/10 bg-white/[0.05] text-zinc-400"
                                            }
                                        `}
                                    >
                                        {twoFactorLoading ||
                                        twoFactorMutation.isPending ? (
                                            <LoaderCircle
                                                size={21}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <ShieldCheck size={21} />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-medium text-white">
                                                Two-Factor Authentication
                                            </p>

                                            {twoFactorEnabled && (
                                                <span className="
                                                    rounded-full border border-emerald-500/20
                                                    bg-emerald-500/10 px-2 py-0.5
                                                    text-[9px] font-medium text-emerald-400
                                                ">
                                                    Protected
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-xs text-zinc-500">
                                            {twoFactorLoading
                                                ? "Checking security status..."
                                                : twoFactorEnabled === null
                                                    ? "Status unavailable"
                                                    : twoFactorEnabled
                                                        ? "Verification code required at login."
                                                        : "Add an extra layer of account protection."}
                                        </p>

                                        <p
                                            className={`
                                                mt-2 text-[10px] font-medium
                                                ${
                                                    twoFactorEnabled
                                                        ? "text-emerald-400"
                                                        : twoFactorEnabled === false
                                                            ? "text-zinc-500"
                                                            : "text-amber-400"
                                                }
                                            `}
                                        >
                                            {twoFactorEnabled === null
                                                ? "Unable to read status"
                                                : twoFactorEnabled
                                                    ? "Currently enabled"
                                                    : "Currently disabled"}
                                        </p>
                                    </div>
                                </div>

                                {/* Toggle */}
                                <div
                                    className={`
                                        relative ml-3 flex h-6 w-11
                                        shrink-0 items-center
                                        rounded-full transition-colors duration-300
                                        ${
                                            twoFactorEnabled
                                                ? "bg-emerald-500"
                                                : "bg-zinc-700"
                                        }
                                    `}
                                >
                                    <motion.span
                                        className="
                                            absolute left-0.5 h-5 w-5
                                            rounded-full bg-white shadow-md
                                        "
                                        animate={{
                                            x: twoFactorEnabled ? 20 : 0
                                        }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 500,
                                            damping: 30
                                        }}
                                    />
                                </div>
                            </motion.button>

                            <p className="px-1 text-[11px] text-zinc-600">
                                Two-factor authentication adds an extra verification
                                step whenever you sign in.
                            </p>

                        </motion.div>

                    ) : verificationStep ? (

                        /* Verify Email */
                        <motion.form
                            key="verification"
                            initial={{ opacity: 0, x: 25 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -25 }}
                            transition={{
                                duration: 0.3,
                                ease: [0.25, 0.1, 0.25, 1]
                            }}
                            onSubmit={handleConfirmEmail}
                        >
                            <div className="flex items-center gap-2">

                                <input
                                    autoFocus
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    disabled={isPending}
                                    placeholder="Enter verification code"
                                    inputMode="numeric"
                                    className="
                                        h-12 flex-1 rounded-2xl
                                        border border-white/10 bg-white/4
                                        px-4 text-sm text-white outline-none
                                        transition placeholder:text-zinc-600
                                        focus:border-blue-500/40
                                        focus:bg-white/6
                                        disabled:opacity-50
                                    "
                                />

                                <motion.button
                                    type="submit"
                                    whileTap={{ scale: 0.9 }}
                                    disabled={isPending}
                                    className="
                                        flex h-12 w-12 shrink-0
                                        cursor-pointer items-center justify-center
                                        rounded-2xl bg-blue-500 text-white
                                        shadow-lg shadow-blue-500/20
                                        transition hover:bg-blue-400
                                        disabled:pointer-events-none
                                        disabled:opacity-50
                                    "
                                >
                                    <ArrowRight size={19} />
                                </motion.button>

                            </div>

                            <p className="mt-3 px-1 text-xs text-zinc-600">
                                {confirmEmailMutation.isPending
                                    ? "Verifying..."
                                    : "Enter the code sent to your new email"}
                            </p>
                        </motion.form>

                    ) : activeField === "email" ? (

                        /* Update Email */
                        <motion.form
                            key="email"
                            initial={{ opacity: 0, x: 25 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -25 }}
                            transition={{
                                duration: 0.3,
                                ease: [0.25, 0.1, 0.25, 1]
                            }}
                            onSubmit={handleRequestEmail}
                        >
                            <div className="flex items-center gap-2">

                                <input
                                    autoFocus
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isPending}
                                    placeholder="Enter your new email"
                                    className="
                                        h-12 flex-1 rounded-2xl
                                        border border-white/10 bg-white/4
                                        px-4 text-sm text-white outline-none
                                        transition placeholder:text-zinc-600
                                        focus:border-blue-500/40
                                        focus:bg-white/6
                                        disabled:opacity-50
                                    "
                                />

                                <motion.button
                                    type="submit"
                                    whileTap={{ scale: 0.9 }}
                                    disabled={isPending}
                                    className="
                                        flex h-12 w-12 shrink-0
                                        cursor-pointer items-center justify-center
                                        rounded-2xl bg-blue-500 text-white
                                        shadow-lg shadow-blue-500/20
                                        transition hover:bg-blue-400
                                        disabled:pointer-events-none
                                        disabled:opacity-50
                                    "
                                >
                                    <ArrowRight size={19} />
                                </motion.button>

                            </div>

                            <p className="mt-3 px-1 text-xs text-zinc-600">
                                {requestEmailMutation.isPending
                                    ? "Sending verification code..."
                                    : "Press Enter to continue"}
                            </p>
                        </motion.form>

                    ) : (

                        /* Update Password */
                        <motion.form
                            key="password"
                            initial={{ opacity: 0, x: 25 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -25 }}
                            transition={{
                                duration: 0.3,
                                ease: [0.25, 0.1, 0.25, 1]
                            }}
                            onSubmit={handleUpdatePassword}
                        >

                            <div className="space-y-2">

                                <input
                                    autoFocus
                                    type="password"
                                    value={passwords.currentPassword}
                                    onChange={(e) =>
                                        setPasswords((prev) => ({
                                            ...prev,
                                            currentPassword: e.target.value
                                        }))
                                    }
                                    disabled={isPending}
                                    placeholder="Enter your current password"
                                    className="
                                        h-12 w-full rounded-2xl
                                        border border-white/10 bg-white/4
                                        px-4 text-sm text-white outline-none
                                        transition placeholder:text-zinc-600
                                        focus:border-blue-500/40
                                        focus:bg-white/6
                                        disabled:opacity-50
                                    "
                                />

                                <input
                                    type="password"
                                    value={passwords.newPassword}
                                    onChange={(e) =>
                                        setPasswords((prev) => ({
                                            ...prev,
                                            newPassword: e.target.value
                                        }))
                                    }
                                    disabled={isPending}
                                    placeholder="Enter your new password"
                                    className="
                                        h-12 w-full rounded-2xl
                                        border border-white/10 bg-white/4
                                        px-4 text-sm text-white outline-none
                                        transition placeholder:text-zinc-600
                                        focus:border-blue-500/40
                                        focus:bg-white/6
                                        disabled:opacity-50
                                    "
                                />

                                <div className="flex justify-end pt-1">

                                    <motion.button
                                        type="submit"
                                        whileTap={{ scale: 0.9 }}
                                        disabled={isPending}
                                        className="
                                            flex h-12 w-12 shrink-0
                                            cursor-pointer items-center justify-center
                                            rounded-2xl bg-blue-500 text-white
                                            shadow-lg shadow-blue-500/20
                                            transition hover:bg-blue-400
                                            disabled:pointer-events-none
                                            disabled:opacity-50
                                        "
                                    >
                                        <ArrowRight size={19} />
                                    </motion.button>

                                </div>

                            </div>

                            <p className="mt-3 px-1 text-xs text-zinc-600">
                                {updatePasswordMutation.isPending
                                    ? "Updating password..."
                                    : "Press Enter to update"}
                            </p>

                        </motion.form>
                    )}

                </AnimatePresence>
            </div>
        </main>
    );
};

export default SecurityProfile;
