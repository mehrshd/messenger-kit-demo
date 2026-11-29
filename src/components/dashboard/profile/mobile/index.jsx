
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
    AtSign,
    CalendarDays,
    ImagePlus,
    Mail,
    ShieldCheck,
} from "lucide-react";

import { InfoRow } from "../../../../core/design/infoCard";
import updateProfile from "../../../../core/services/api/updateAccount/updateProfileServices/updateProfile";
import AvatarEditor from "../../getCroppedImage/AvatarEditor";

// Convert MariaDB datetime to a valid JavaScript Date
function parseCreatedAt(value) {
    if (!value) return null;

    const normalized = String(value).trim().replace(" ", "T");

    const date = new Date(
        /^\d{4}-\d{2}-\d{2}T/.test(normalized)
            ? `${normalized}Z`
            : normalized
    );

    return Number.isNaN(date.getTime()) ? null : date;
}

export default function Mobile({ user }) {
    const [avatar, setAvatar] = useState(user?.avatar);

    useEffect(() => {
        setAvatar(user?.avatar);
    }, [user?.avatar]);

    const avatarUrl = avatar
        ? avatar.startsWith("http")
            ? avatar
            : `${import.meta.env.VITE_API_URL}${avatar}`
        : "/iconUserr.png";

    // Account information
    const createdAt = parseCreatedAt(user?.created_at);

    const accountDate = createdAt
        ? new Intl.DateTimeFormat("en-CA", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              timeZone: "UTC",
          }).format(createdAt)
        : "Not available";

    const accountRole =
        typeof user?.role === "string" && user.role.trim()
            ? user.role.trim().toUpperCase()
            : "Not assigned";

    return (
        <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="
                h-dvh w-full
                overflow-y-auto overscroll-y-contain
                bg-[#0a101b] text-white
            "
        >
            <div
                className="
                    relative flex min-h-full w-full flex-col
                    border border-white/[0.07]
                    bg-[#0a101b]
                    shadow-2xl shadow-black/30
                    backdrop-blur-2xl
                "
            >
                {/* Banner */}
                <div
                    className="
                        relative h-36 shrink-0 overflow-hidden
                        border-b border-white/[0.04]
                        bg-[#101a2b]
                    "
                >
                    <div
                        className="
                            absolute -left-16 -top-32
                            h-80 w-80 rounded-full
                            bg-blue-500/[0.12] blur-[90px]
                        "
                    />

                    <div
                        className="
                            absolute -right-12 -top-24
                            h-72 w-72 rounded-full
                            bg-purple-500/[0.10] blur-[90px]
                        "
                    />

                    <div
                        className="
                            absolute inset-0
                            bg-linear-to-b
                            from-transparent
                            via-transparent
                            to-[#0a101b]/80
                        "
                    />

                    <div
                        className="
                            absolute right-5 top-5
                            flex items-center gap-2
                            rounded-full border border-white/[0.08]
                            bg-black/15 px-3 py-1.5
                            text-[10px] font-medium
                            tracking-wider text-white/35
                            backdrop-blur-xl
                        "
                    >
                        <span
                            className="
                                h-1.5 w-1.5 rounded-full
                                bg-emerald-400/80
                            "
                        />
                        PROFILE
                    </div>
                </div>

                {/* Avatar */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        delay: 0.15,
                        type: "spring",
                        stiffness: 170,
                        damping: 18,
                    }}
                    className="
                        absolute left-1/2 top-[5.25rem]
                        z-10 -translate-x-1/2
                    "
                >
                    <AvatarEditor
                        onUpload={updateProfile}
                        onSuccess={setAvatar}
                    >
                        {({ openFilePicker, loading }) => (
                            <button
                                type="button"
                                onClick={openFilePicker}
                                disabled={loading}
                                aria-label="Change profile picture"
                                className="
                                    group relative
                                    h-28 w-28
                                    overflow-hidden
                                    rounded-full
                                    border-[5px]
                                    border-[#0a101b]
                                    bg-[#111b2b]
                                    shadow-xl shadow-black/30
                                    disabled:cursor-wait
                                "
                            >
                                <img
                                    src={avatarUrl}
                                    alt="Profile avatar"
                                    className="
                                        h-full w-full
                                        rounded-full object-cover
                                        transition duration-300
                                        group-hover:scale-105
                                        group-hover:brightness-50
                                    "
                                />

                                <div
                                    className="
                                        absolute inset-0
                                        flex items-center justify-center
                                        rounded-full bg-black/20
                                        opacity-0 transition duration-200
                                        group-hover:opacity-100
                                    "
                                >
                                    {loading ? (
                                        <span
                                            className="
                                                h-6 w-6 animate-spin
                                                rounded-full
                                                border-2 border-white/30
                                                border-t-white
                                            "
                                        />
                                    ) : (
                                        <ImagePlus
                                            size={23}
                                            className="text-white"
                                        />
                                    )}
                                </div>
                            </button>
                        )}
                    </AvatarEditor>
                </motion.div>

                {/* Identity */}
                <div
                    className="
                        flex flex-col items-center
                        px-5 pb-7 pt-[4.75rem]
                        text-center
                    "
                >
                    <motion.h1
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="
                            max-w-full break-words
                            text-2xl font-semibold
                            tracking-tight text-white
                        "
                    >
                        {user?.fullname || "User"}
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="
                            mt-2 max-w-sm
                            text-sm leading-relaxed
                            text-white/40
                        "
                    >
                        {user?.bio || "No bio added yet."}
                    </motion.p>

                    {/* Role */}
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45 }}
                        className="
                            mt-4 inline-flex items-center gap-2
                            rounded-full
                            border border-white/[0.08]
                            bg-white/[0.035]
                            px-3.5 py-2
                            text-[11px] font-medium
                            tracking-wide text-zinc-400
                        "
                    >
                        <ShieldCheck
                            size={14}
                            className="text-indigo-300/70"
                        />
                        {accountRole}
                    </motion.div>
                </div>

                {/* Divider */}
                <div
                    className="
                        mx-5 h-px
                        bg-linear-to-r
                        from-transparent
                        via-white/[0.09]
                        to-transparent
                    "
                />

                {/* Account Information */}
                <div className="w-full px-5 pb-8 pt-7">
                    <div className="mb-4">
                        <p
                            className="
                                text-[10px] font-semibold
                                tracking-[0.22em]
                                text-blue-300/40
                            "
                        >
                            ACCOUNT OVERVIEW
                        </p>

                        <h2
                            className="
                                mt-2 text-lg font-semibold
                                tracking-tight text-zinc-200
                            "
                        >
                            Account details
                        </h2>

                        <p className="mt-1 text-xs text-zinc-600">
                            Your personal account information
                        </p>
                    </div>

                    {/* Information Panel */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.3 }}
                        className="
                            w-full rounded-2xl
                            border border-white/[0.06]
                            bg-white/[0.018]
                            px-4
                        "
                    >
                        <InfoRow
                            icon={<Mail size={17} />}
                            label="Email address"
                            value={user?.email || "Not available"}
                            delay={0.45}
                        />

                        <div className="h-px w-full bg-white/[0.055]" />

                        <InfoRow
                            icon={<AtSign size={17} />}
                            label="Username"
                            value={user?.username || "Not selected"}
                            delay={0.5}
                        />

                        <div className="h-px w-full bg-white/[0.055]" />

                        <InfoRow
                            icon={<CalendarDays size={17} />}
                            label="Joined"
                            value={accountDate}
                            delay={0.55}
                        />
                    </motion.div>
                </div>
            </div>
        </motion.section>
    );
}
