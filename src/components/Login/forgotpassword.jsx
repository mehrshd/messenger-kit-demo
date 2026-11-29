
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Mail,
    ShieldCheck,
    KeyRound,
    LoaderCircle,
    RefreshCw
} from "lucide-react";

import {
    ForgotPass_Email,
    ForgotPass_RecoveryCode,
    ForgotPass_Code,
    ForgotNewPassWord
} from "../../core/services/api/auth/forgotPassword/forgotPassword";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

const ForgotPass = ({
    initialEmail = "",
    onBack,
    onComplete
}) => {
    const [step, setStep] = useState(1);

    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [busy, setBusy] = useState("");

    const [resendCooldown, setResendCooldown] = useState(0);

    // Countdown timer
    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = setInterval(() => {
            setResendCooldown((current) =>
                Math.max(0, current - 1)
            );
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    const getErrorMessage = (err, fallback) =>
        err?.message || fallback;

    // Step 1: Request recovery code
    const handleRequestCode = async (event) => {
        event.preventDefault();

        if (!email.trim() || busy) return;

        setError("");
        setInfo("");
        setBusy("email");

        try {
            const result = await ForgotPass_Email(email.trim());

            if (!result?.success) {
                throw new Error(
                    result?.message || "Failed to send recovery code."
                );
            }

            setStep(2);
            setCode("");
            setResendCooldown(RESEND_COOLDOWN);

            setInfo(
                result.message || "Verification code sent successfully."
            );
        } catch (err) {
            setError(
                getErrorMessage(err, "Failed to send recovery code.")
            );
        } finally {
            setBusy("");
        }
    };

    // Step 2: Verify recovery code
    const handleVerifyCode = async (event) => {
        event.preventDefault();

        if (code.length !== CODE_LENGTH || busy) return;

        setError("");
        setInfo("");
        setBusy("verify");

        try {
            const result = await ForgotPass_Code(code);

            if (!result?.success) {
                throw new Error(
                    result?.message || "Invalid verification code."
                );
            }

            setCode("");
            setStep(3);
        } catch (err) {
            setError(
                getErrorMessage(err, "Invalid verification code.")
            );
        } finally {
            setBusy("");
        }
    };

    // Resend recovery code
    const handleResendCode = async () => {
        if (busy || resendCooldown > 0) return;

        setError("");
        setInfo("");
        setBusy("resend");

        try {
            const result = await ForgotPass_RecoveryCode();

            if (!result?.success) {
                throw new Error(
                    result?.message || "Failed to resend recovery code."
                );
            }

            setCode("");
            setResendCooldown(RESEND_COOLDOWN);

            setInfo(
                result.message || "A new code has been sent."
            );
        } catch (err) {
            setError(
                getErrorMessage(err, "Failed to resend recovery code.")
            );
        } finally {
            setBusy("");
        }
    };

    // Step 3: Save new password
    const handleResetPassword = async (event) => {
        event.preventDefault();

        if (!newPassword.trim() || busy) return;

        setError("");
        setInfo("");
        setBusy("password");

        try {
            const result = await ForgotNewPassWord(newPassword);

            if (!result?.success) {
                throw new Error(
                    result?.message || "Failed to update password."
                );
            }

            onComplete?.(email.trim());
        } catch (err) {
            setError(
                getErrorMessage(err, "Failed to update password.")
            );
        } finally {
            setBusy("");
        }
    };

    const handleCodeChange = (value) => {
        setCode(
            value.replace(/\D/g, "").slice(0, CODE_LENGTH)
        );

        setError("");
        setInfo("");
    };

    const titles = {
        1: {
            title: "Forgot password?",
            description: "Enter your email to recover your account.",
            icon: Mail
        },
        2: {
            title: "Check your email",
            description: "Enter the verification code we sent you.",
            icon: ShieldCheck
        },
        3: {
            title: "Create new password",
            description: "Choose a new password for your account.",
            icon: KeyRound
        }
    };

    const CurrentIcon = titles[step].icon;

    return (
        <div className="
            relative min-h-screen overflow-hidden
            bg-[#080d14] text-white
        ">

            {/* Background */}
            <div className="
                pointer-events-none absolute -left-24 top-10
                h-72 w-72 rounded-full bg-blue-500/[0.07] blur-3xl
            " />

            <div className="
                pointer-events-none absolute -right-24 bottom-10
                h-72 w-72 rounded-full bg-purple-500/[0.07] blur-3xl
            " />

            <div className="
                relative z-10 flex min-h-screen
                items-center justify-center px-5 py-10
            ">

                <div className="w-full max-w-100">

                    {/* Back */}
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={onBack}
                        disabled={Boolean(busy)}
                        className="
                            mb-7 flex h-10 w-10 items-center
                            justify-center rounded-xl
                            border border-white/10 bg-white/5
                            text-zinc-400 transition
                            hover:bg-white/10 hover:text-white
                            disabled:opacity-50
                        "
                    >
                        <ArrowLeft size={18} />
                    </motion.button>

                    {/* Header */}
                    <div className="mb-9 text-center">

                        <motion.div
                            key={step}
                            initial={{ opacity: 0, scale: 0.8, y: 5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="
                                mx-auto flex h-14 w-14
                                items-center justify-center
                                rounded-2xl border border-white/10
                                bg-white/[0.05] text-zinc-200
                            "
                        >
                            <CurrentIcon size={24} />
                        </motion.div>

                        <div className="mt-5">
                            <h1 className="
                                text-3xl font-semibold
                                tracking-tight text-white
                            ">
                                {titles[step].title}
                            </h1>

                            <p className="mt-2 text-sm text-zinc-500">
                                {titles[step].description}
                            </p>
                        </div>

                        {/* Progress */}
                        <div className="mx-auto mt-6 flex max-w-36 gap-2">
                            {[1, 2, 3].map((item) => (
                                <motion.div
                                    key={item}
                                    animate={{
                                        backgroundColor:
                                            item <= step
                                                ? "#818cf8"
                                                : "#27272a"
                                    }}
                                    className="h-1.5 flex-1 rounded-full"
                                />
                            ))}
                        </div>
                    </div>

                    {/* Steps */}
                    <AnimatePresence mode="wait">

                        {/* STEP 1: EMAIL */}
                        {step === 1 && (
                            <motion.form
                                key="email"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                                onSubmit={handleRequestCode}
                                className="space-y-5"
                            >
                                <div className="space-y-2">
                                    <label className="
                                        block text-sm text-zinc-400
                                    ">
                                        Email address
                                    </label>

                                    <input
                                        type="email"
                                        autoFocus
                                        autoComplete="email"
                                        required
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setError("");
                                        }}
                                        disabled={Boolean(busy)}
                                        placeholder="Enter your email"
                                        className="
                                            h-12 w-full rounded-2xl
                                            border border-white/10
                                            bg-white/[0.035] px-4
                                            text-sm text-white outline-none
                                            transition
                                            placeholder:text-zinc-600
                                            focus:border-indigo-400/50
                                            focus:bg-white/[0.06]
                                            disabled:opacity-50
                                        "
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={!email.trim() || Boolean(busy)}
                                    className="
                                        flex h-12 w-full items-center
                                        justify-center gap-2 rounded-2xl
                                        bg-white text-sm font-semibold
                                        text-black transition
                                        hover:bg-zinc-200
                                        disabled:cursor-not-allowed
                                        disabled:opacity-40
                                    "
                                >
                                    {busy === "email" ? (
                                        <>
                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />
                                            Sending code...
                                        </>
                                    ) : (
                                        <>
                                            Send verification code
                                            <ArrowRight size={17} />
                                        </>
                                    )}
                                </button>
                            </motion.form>
                        )}

                        {/* STEP 2: CODE */}
                        {step === 2 && (
                            <motion.form
                                key="code"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                                onSubmit={handleVerifyCode}
                                className="space-y-6"
                            >

                                <div className="
                                    rounded-xl border border-white/[0.07]
                                    bg-white/[0.025] px-3 py-3 text-center
                                ">
                                    <p className="text-xs text-zinc-500">
                                        Verification code sent to
                                    </p>

                                    <p className="
                                        mt-1 truncate text-sm
                                        font-medium text-zinc-200
                                    ">
                                        {email}
                                    </p>
                                </div>

                                {/* Six digit boxes */}
                                <div className="space-y-3">
                                    <label className="
                                        block text-sm text-zinc-400
                                    ">
                                        Verification code
                                    </label>

                                    <motion.div
                                        animate={
                                            error
                                                ? { x: [0, -6, 6, -4, 4, 0] }
                                                : { x: 0 }
                                        }
                                        transition={{ duration: 0.35 }}
                                        className="relative"
                                    >
                                        <div className="
                                            flex items-center justify-center
                                            gap-2 sm:gap-3
                                        ">
                                            {Array.from({
                                                length: CODE_LENGTH
                                            }).map((_, index) => {
                                                const digit = code[index];
                                                const isActive =
                                                    index === code.length;

                                                return (
                                                    <motion.div
                                                        key={index}
                                                        animate={{
                                                            scale: digit
                                                                ? [0.9, 1.05, 1]
                                                                : 1
                                                        }}
                                                        transition={{
                                                            duration: 0.2
                                                        }}
                                                        className={`
                                                            relative flex h-12
                                                            w-10 items-center
                                                            justify-center
                                                            rounded-xl border
                                                            bg-white/[0.03]
                                                            text-xl font-semibold
                                                            sm:h-14 sm:w-12
                                                            ${
                                                                error
                                                                    ? "border-red-500/60 bg-red-500/10 text-red-400"
                                                                    : isActive
                                                                        ? "border-white/40 bg-white/[0.07]"
                                                                        : digit
                                                                            ? "border-white/20 bg-white/[0.08]"
                                                                            : "border-white/[0.08]"
                                                            }
                                                        `}
                                                    >
                                                        {digit}

                                                        {isActive && !error && !busy && (
                                                            <motion.span
                                                                className="
                                                                    absolute bottom-2
                                                                    h-0.5 w-3
                                                                    rounded-full bg-white
                                                                "
                                                                animate={{
                                                                    opacity: [0.3, 1, 0.3]
                                                                }}
                                                                transition={{
                                                                    duration: 1,
                                                                    repeat: Infinity
                                                                }}
                                                            />
                                                        )}
                                                    </motion.div>
                                                );
                                            })}
                                        </div>

                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            maxLength={CODE_LENGTH}
                                            value={code}
                                            onChange={(e) =>
                                                handleCodeChange(e.target.value)
                                            }
                                            disabled={Boolean(busy)}
                                            aria-label="Verification code"
                                            className="
                                                absolute inset-0
                                                h-full w-full cursor-text
                                                opacity-0
                                            "
                                            autoFocus
                                        />
                                    </motion.div>
                                </div>

                                {/* Resend countdown */}
                                <div className="
                                    flex flex-col items-center
                                    justify-center gap-2
                                    text-sm
                                ">
                                    <p className="text-zinc-500">
                                        Didn't receive the code?
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleResendCode}
                                        disabled={
                                            Boolean(busy) ||
                                            resendCooldown > 0
                                        }
                                        className={`
                                            flex items-center gap-2
                                            font-medium transition
                                            ${
                                                resendCooldown > 0 || busy
                                                    ? "cursor-not-allowed text-zinc-600"
                                                    : "text-indigo-300 hover:text-white"
                                            }
                                        `}
                                    >
                                        {busy === "resend" ? (
                                            <>
                                                <LoaderCircle
                                                    size={15}
                                                    className="animate-spin"
                                                />
                                                Sending...
                                            </>
                                        ) : resendCooldown > 0 ? (
                                            <>
                                                <RefreshCw size={14} />
                                                Resend code in
                                                <span className="
                                                    font-semibold tabular-nums
                                                    text-indigo-300
                                                ">
                                                    {`00:${String(resendCooldown).padStart(2, "0")}`}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <RefreshCw size={14} />
                                                Resend code
                                            </>
                                        )}
                                    </button>

                                    {resendCooldown > 0 && (
                                        <div className="
                                            mt-1 h-1 w-36 overflow-hidden
                                            rounded-full bg-white/[0.07]
                                        ">
                                            <motion.div
                                                className="
                                                    h-full rounded-full
                                                    bg-indigo-400
                                                "
                                                initial={false}
                                                animate={{
                                                    width: `${
                                                        (resendCooldown /
                                                            RESEND_COOLDOWN) *
                                                        100
                                                    }%`
                                                }}
                                                transition={{ duration: 0.3 }}
                                            />
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        code.length !== CODE_LENGTH ||
                                        Boolean(busy)
                                    }
                                    className="
                                        flex h-12 w-full items-center
                                        justify-center gap-2 rounded-2xl
                                        bg-white text-sm font-semibold
                                        text-black transition
                                        hover:bg-zinc-200
                                        disabled:cursor-not-allowed
                                        disabled:opacity-40
                                    "
                                >
                                    {busy === "verify" ? (
                                        <>
                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            Verify code
                                            <ArrowRight size={17} />
                                        </>
                                    )}
                                </button>
                            </motion.form>
                        )}

                        {/* STEP 3: NEW PASSWORD */}
                        {step === 3 && (
                            <motion.form
                                key="password"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                                onSubmit={handleResetPassword}
                                className="space-y-5"
                            >

                                <div className="
                                    rounded-xl border border-emerald-500/10
                                    bg-emerald-500/[0.045] px-4 py-3
                                ">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck
                                            size={17}
                                            className="text-emerald-400"
                                        />

                                        <p className="text-xs text-emerald-300">
                                            Verification successful
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="
                                        block text-sm text-zinc-400
                                    ">
                                        New password
                                    </label>

                                    <input
                                        type="password"
                                        autoFocus
                                        autoComplete="new-password"
                                        required
                                        value={newPassword}
                                        onChange={(e) => {
                                            setNewPassword(e.target.value);
                                            setError("");
                                        }}
                                        disabled={Boolean(busy)}
                                        placeholder="Enter your new password"
                                        className="
                                            h-12 w-full rounded-2xl
                                            border border-white/10
                                            bg-white/[0.035] px-4
                                            text-sm text-white outline-none
                                            transition
                                            placeholder:text-zinc-600
                                            focus:border-indigo-400/50
                                            focus:bg-white/[0.06]
                                            disabled:opacity-50
                                        "
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        !newPassword.trim() ||
                                        Boolean(busy)
                                    }
                                    className="
                                        flex h-12 w-full items-center
                                        justify-center gap-2 rounded-2xl
                                        bg-white text-sm font-semibold
                                        text-black transition
                                        hover:bg-zinc-200
                                        disabled:cursor-not-allowed
                                        disabled:opacity-40
                                    "
                                >
                                    {busy === "password" ? (
                                        <>
                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />
                                            Updating password...
                                        </>
                                    ) : (
                                        <>
                                            Reset password
                                            <ArrowRight size={17} />
                                        </>
                                    )}
                                </button>
                            </motion.form>
                        )}

                    </AnimatePresence>

                    {/* Messages */}
                    <AnimatePresence mode="wait">
                        {error && (
                            <motion.p
                                key="error"
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className="
                                    mt-5 rounded-xl border
                                    border-red-500/15 bg-red-500/[0.07]
                                    px-3 py-2.5 text-center text-xs
                                    text-red-400
                                "
                            >
                                {error}
                            </motion.p>
                        )}

                        {info && (
                            <motion.p
                                key="info"
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className="
                                    mt-5 rounded-xl border
                                    border-emerald-500/15
                                    bg-emerald-500/[0.07]
                                    px-3 py-2.5 text-center text-xs
                                    text-emerald-400
                                "
                            >
                                {info}
                            </motion.p>
                        )}
                    </AnimatePresence>

                    <p className="
                        mt-8 text-center text-[11px]
                        tracking-wide text-zinc-600
                    ">
                        Account recovery · Secure verification
                    </p>

                </div>
            </div>
        </div>
    );
};

export default ForgotPass;
