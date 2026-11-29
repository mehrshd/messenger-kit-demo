
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "../../core/design/button";

type VerifyCodeProps = {
  email?: string;
  error?: string;
  isVerifying?: boolean;
  isResending?: boolean;
  onVerify: (code: string) => void;
  onResend: () => void;
  onCodeChange?: () => void;
};

const CODE_LENGTH = 6;

const VerifyCode = ({
  email,
  error,
  isVerifying = false,
  isResending = false,
  onVerify,
  onResend,
  onCodeChange,
}: VerifyCodeProps) => {
  const [code, setCode] = useState("");

  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);

    setCode(digits);
    onCodeChange?.();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (code.length !== CODE_LENGTH || isVerifying) return;

    onVerify(code);
  };

  const hasError = Boolean(error);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d14]">

      {/* Background */}
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/4 blur-3xl" />
      <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-white/4 blur-3xl" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5">

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-100"
        >

          {/* Header */}
          <div className="text-center">

            <motion.div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/6"
              animate={{ scale: hasError ? [1, 0.94, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-2xl">✉</span>
            </motion.div>

            <div className="mt-3 mb-8">

              <h1 className="py-3 text-4xl font-semibold tracking-tight text-white">
                Verify your email
              </h1>

              <p className="text-sm text-zinc-500">
                Enter the verification code sent to
              </p>

              {email && (
                <p className="mt-1 text-sm font-medium text-zinc-300">
                  {email}
                </p>
              )}

            </div>
          </div>

          {/* OTP Input */}
          <div className="space-y-5">

            <div className="space-y-3">

              <label className="block text-sm text-zinc-400">
                Verification code
              </label>

              <motion.div
                animate={
                  hasError
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.35 }}
                className="relative"
              >

                <div
                  className={`flex items-center justify-center gap-2 sm:gap-3 ${
                    hasError ? "text-red-400" : "text-white"
                  }`}
                >
                  {Array.from({ length: CODE_LENGTH }).map((_, index) => {
                    const digit = code[index];
                    const isActive = index === code.length;

                    return (
                      <motion.div
                        key={index}
                        animate={{
                          scale: digit ? [0.9, 1.06, 1] : 1,
                        }}
                        transition={{ duration: 0.2 }}
                        className={`
                          relative flex h-12 w-11 items-center justify-center
                          rounded-xl border bg-white/[0.03]
                          text-xl font-semibold
                          transition-all duration-200
                          sm:h-14 sm:w-12
                          ${
                            hasError
                              ? "border-red-500/60 bg-red-500/10 text-red-400"
                              : isActive
                                ? "border-white/40 bg-white/[0.07] shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                                : digit
                                  ? "border-white/20 bg-white/[0.08]"
                                  : "border-white/[0.08]"
                          }
                        `}
                      >
                        <AnimatePresence mode="wait">
                          {digit && (
                            <motion.span
                              key={digit}
                              initial={{ opacity: 0, y: 8, scale: 0.6 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -8, scale: 0.6 }}
                              transition={{ duration: 0.15 }}
                            >
                              {digit}
                            </motion.span>
                          )}
                        </AnimatePresence>

                        {isActive && !hasError && (
                          <motion.span
                            className="absolute bottom-2 h-0.5 w-3 rounded-full bg-white"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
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
                  onChange={(e) => handleChange(e.target.value)}
                  disabled={isVerifying}
                  aria-label="Verification code"
                  className="absolute inset-0 h-full w-full cursor-text opacity-0"
                  autoFocus
                />

              </motion.div>

              {/* Error */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-center text-xs text-red-400"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

            </div>

            {/* Resend */}
            <div className="flex items-center justify-center gap-1 text-sm">

              <span className="text-zinc-500">
                Didn't receive the code?
              </span>

              <button
                type="button"
                onClick={onResend}
                disabled={isResending || isVerifying}
                className="font-medium text-zinc-300 transition hover:text-white disabled:opacity-40"
              >
                {isResending ? "Sending..." : "Resend code"}
              </button>

            </div>

            {/* Verify */}
            <Button
              type="submit"
              disabled={code.length !== CODE_LENGTH || isVerifying}
              onClick={() => {}}
            >
              {isVerifying ? "Verifying..." : "Verify email"}
            </Button>

          </div>

        </form>

      </div>
    </div>
  );
};

export default VerifyCode;