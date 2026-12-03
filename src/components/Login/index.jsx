
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoaderCircle, ArrowRight } from "lucide-react";

import Field from "../../core/design/input";

// import imagePassWord from "../../../public/images/Keyhole-Lock-Circle--Streamline-Plump.svg";
// import imageEmail from "../../../public/images/Email-2--Streamline-Cyber (2).png";

import Notification from "../../core/design/notification";
import LoginRes from "../../core/services/api/auth/login/login";
import VerifyLogin from "../../core/services/api/auth/login/verifyLogin";

import { useMutation } from "@tanstack/react-query";
import Navigate from "../../core/custom/navigate";
import VerifyCode from "../verifycode";
import ForgotPass from "./forgotpassword";

const imagePassWord = "/images/Keyhole-Lock-Circle--Streamline-Plump.svg";
const imageEmail = "/images/Email-2--Streamline-Cyber (2).png";

const requiresTwoFactor = (data) => {
    return (
        data?.requiresTwoFactor === true ||
        data?.data?.requiresTwoFactor === true ||
        data?.data?.data?.requiresTwoFactor === true
    );
};

const Login = () => {
    const [step, setStep] = useState(1);

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");

    const [verifyError, setVerifyError] = useState("");
    const [loginError, setLoginError] = useState("");
    const [loginInfo, setLoginInfo] = useState("");

    const [showForgotPass, setShowForgotPass] = useState(false);

    const navigate = Navigate();

    // Login
    const loginMutation = useMutation({
        mutationKey: ["login"],
        mutationFn: LoginRes,

        onSuccess: (data) => {
            if (!data?.success) {
                setLoginError(data?.message || "Login failed.");
                return;
            }

            setLoginError("");

            if (requiresTwoFactor(data)) {
                setVerifyError("");
                setStep(3);
                return;
            }

            navigate("/Dashboard/profile");
        },

        onError: (error) => {
            setLoginError(error.message || "Something went wrong.");
        }
    });

    // Verify Login Code
    const verifyMutation = useMutation({
        mutationKey: ["verify-login"],
        mutationFn: VerifyLogin,

        onSuccess: (data) => {
            if (data?.success) {
                navigate("/Dashboard/profile");
                return;
            }

            setVerifyError(
                data?.message || "Invalid verification code."
            );
        },

        onError: (error) => {
            setVerifyError(
                error.message || "Invalid verification code."
            );
        }
    });

    // Resend Login Code
    const resendMutation = useMutation({
        mutationKey: ["resend-login-code"],

        mutationFn: () =>
            LoginRes({
                identifier,
                password
            }),

        onSuccess: (data) => {
            if (!data?.success) {
                setVerifyError(
                    data?.message || "Failed to resend verification code."
                );
                return;
            }

            if (!requiresTwoFactor(data)) {
                setVerifyError(
                    "Two-factor verification is no longer required."
                );
                return;
            }

            setVerifyError("");
        },

        onError: (error) => {
            setVerifyError(
                error.message || "Failed to resend verification code."
            );
        }
    });

    const handleNext = (e) => {
        e.preventDefault();

        if (!identifier.trim()) return;

        setLoginError("");
        setStep(2);
    };

    const handleLogin = (e) => {
        e.preventDefault();

        if (!identifier.trim() || !password.trim()) return;

        setLoginError("");

        loginMutation.mutate({
            identifier: identifier.trim(),
            password
        });
    };

    const handleVerify = (code) => {
        setVerifyError("");

        verifyMutation.mutate({
            code
        });
    };

    const handleResend = () => {
        setVerifyError("");
        resendMutation.mutate();
    };

    // Forgot Password Screen
    if (showForgotPass) {
        return (
            <ForgotPass
                initialEmail={identifier}
                onBack={() => {
                    setShowForgotPass(false);
                }}
                onComplete={(email) => {
                    setShowForgotPass(false);

                    setIdentifier(email);
                    setPassword("");
                    setStep(2);

                    setLoginError("");
                    setVerifyError("");

                    setLoginInfo(
                        "Password updated successfully. Please sign in with your new password."
                    );
                }}
            />
        );
    }

    // Verification Screen
    if (step === 3) {
        return (
            <VerifyCode
                email={identifier}
                error={verifyError}
                isVerifying={verifyMutation.isPending}
                isResending={resendMutation.isPending}
                onVerify={handleVerify}
                onResend={handleResend}
                onCodeChange={() => {
                    setVerifyError("");
                    verifyMutation.reset();
                }}
            />
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#080d14]">

            {/* Background */}
            <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/4 blur-3xl" />
            <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-white/4 blur-3xl" />

            <div className="relative z-10 flex min-h-screen items-center justify-center px-5">

                <form
                    onSubmit={step === 1 ? handleNext : handleLogin}
                    className="w-full max-w-100"
                >

                    {/* Header */}
                    <div className="text-center">

                        <motion.div
                            className="
                                mx-auto flex h-12 w-12
                                items-center justify-center
                                rounded-2xl border border-white/10
                                bg-white/6
                            "
                            animate={{
                                scale: step === 1 ? 1 : 0.96
                            }}
                            transition={{
                                duration: 0.3,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={identifier.charAt(0).toUpperCase() || "A"}
                                    initial={{
                                        opacity: 0,
                                        scale: 0.7,
                                        y: 4
                                    }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                        y: 0
                                    }}
                                    exit={{
                                        opacity: 0,
                                        scale: 0.7,
                                        y: -4
                                    }}
                                    transition={{ duration: 0.2 }}
                                    className="block text-lg font-semibold text-white"
                                >
                                    {identifier.charAt(0).toUpperCase() || "💬"}
                                </motion.span>
                            </AnimatePresence>
                        </motion.div>

                        <div className="relative mt-3 mb-8 min-h-19">

                            <AnimatePresence mode="wait">

                                {step === 1 ? (
                                    <motion.div
                                        key="email-header"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <span className="block py-3 text-4xl font-semibold tracking-tight text-white">
                                            Welcome back
                                        </span>

                                        <span className="block text-sm text-zinc-500">
                                            Enter your identifier
                                        </span>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="password-header"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <span className="block py-3 text-4xl font-semibold tracking-tight text-white">
                                            Almost there
                                        </span>

                                        <span className="block text-sm text-zinc-500">
                                            Enter your password
                                        </span>
                                    </motion.div>
                                )}

                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Login Steps */}
                    <AnimatePresence mode="wait">

                        {step === 1 ? (

                            <motion.div
                                key="identifier"
                                initial={{
                                    opacity: 0,
                                    x: -20,
                                    scale: 0.98
                                }}
                                animate={{
                                    opacity: 1,
                                    x: 0,
                                    scale: 1
                                }}
                                exit={{
                                    opacity: 0,
                                    x: 20,
                                    scale: 0.98
                                }}
                                transition={{ duration: 0.3 }}
                                className="space-y-4"
                            >

                                <Field
                                    type="text"
                                    plaz="type identifier..."
                                    value={identifier}
                                    onChange={(e) =>
                                        setIdentifier(e.target.value)
                                    }
                                    imaged={imageEmail}
                                />

                                {/* Next Button */}
                                <button
                                    type="submit"
                                    disabled={!identifier.trim()}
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
                                    Next
                                    <ArrowRight size={17} />
                                </button>

                                <div className="mt-2 text-right">
                                    <button
                                        type="button"
                                        className="
                                            block w-full text-xs
                                            text-zinc-500 transition
                                            hover:text-white
                                        "
                                        onClick={() => navigate("/register")}
                                    >
                                        Create Account
                                    </button>
                                </div>

                            </motion.div>

                        ) : (

                            <motion.div
                                key="password"
                                initial={{
                                    opacity: 0,
                                    x: 20,
                                    scale: 0.98
                                }}
                                animate={{
                                    opacity: 1,
                                    x: 0,
                                    scale: 1
                                }}
                                exit={{
                                    opacity: 0,
                                    x: -20,
                                    scale: 0.98
                                }}
                                transition={{ duration: 0.3 }}
                                className="space-y-4"
                            >

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    disabled={loginMutation.isPending}
                                    className="
                                        flex w-full items-center
                                        justify-between rounded-xl
                                        border border-white/[0.07]
                                        bg-white/3 px-4 py-3
                                        text-left transition
                                        hover:bg-white/5
                                        disabled:opacity-50
                                    "
                                >
                                    <div className="min-w-0">
                                        <p className="text-[11px] text-zinc-500">
                                            Identifier
                                        </p>

                                        <p className="mt-0.5 truncate text-sm text-zinc-200">
                                            {identifier}
                                        </p>
                                    </div>

                                    <span className="ml-3 text-xs text-zinc-500">
                                        Change
                                    </span>
                                </button>

                                <Field
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    imaged={imagePassWord}
                                />

                                {/* Login Button */}
                                <button
                                    type="submit"
                                    disabled={
                                        !password.trim() ||
                                        loginMutation.isPending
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
                                    {loginMutation.isPending ? (
                                        <>
                                            <LoaderCircle
                                                size={18}
                                                className="animate-spin"
                                            />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Login
                                            <ArrowRight size={17} />
                                        </>
                                    )}
                                </button>

                                {/* Forgot Password */}
                                <div className="text-center">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setLoginError("");
                                            setLoginInfo("");
                                            setShowForgotPass(true);
                                        }}
                                        className="
                                            text-xs text-zinc-500
                                            transition hover:text-white
                                        "
                                    >
                                        Forgot password?
                                    </button>
                                </div>

                            </motion.div>
                        )}

                    </AnimatePresence>

                </form>
            </div>

            {/* Notifications */}
            <AnimatePresence>
                {loginError && (
                    <Notification
                        message={loginError}
                        type="error"
                    />
                )}

                {loginInfo && (
                    <Notification
                        message={loginInfo}
                        type="success"
                    />
                )}
            </AnimatePresence>

        </div>
    );
};

export default Login;
