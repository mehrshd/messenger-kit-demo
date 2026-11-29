
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
    AtSign,
    CalendarDays,
    ImagePlus,
    Mail,
    ShieldCheck,
} from "lucide-react";

import { InfoCard } from "../../../../core/design/infoCard";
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

export default function Tablet({ user }) {
    const [avatar, setAvatar] = useState(user?.avatar);

    useEffect(() => {
        setAvatar(user?.avatar);
    }, [user?.avatar]);

    const avatarUrl = avatar
        ? avatar.startsWith("http")
            ? avatar
            : `${import.meta.env.VITE_API_URL}${avatar}`
        : "/iconUserr.png";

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
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="
                h-dvh w-full
                overflow-y-auto overscroll-y-contain
                bg-[#0a101b] text-white -mt-6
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
                        relative h-48 shrink-0 overflow-hidden
                        border-b border-white/[0.04]
                        bg-[#101a2b]
                    "
                >
                    <div
                        className="
                            absolute -left-20 -top-36
                            h-96 w-96 rounded-full
                            bg-blue-500/[0.13] blur-[100px]
                        "
                    />

                    <div
                        className="
                            absolute -right-16 -top-28
                            h-80 w-80 rounded-full
                            bg-purple-500/[0.12] blur-[100px]
                        "
                    />

                    <div
                        className="
                            absolute right-10 top-8
                            h-40 w-40 rounded-full
                            border border-white/[0.035]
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

                    <div
                        className="
                            absolute inset-0
                            bg-linear-to-b
                            from-transparent
                            via-transparent
                            to-[#0a101b]/90
                        "
                    />
                </div>

                {/* Avatar */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        delay: 0.15,
                        type: "spring",
                        stiffness: 170,
                        damping: 18,
                    }}
                    className="
                        absolute left-8 top-[8.5rem]
                        z-10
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
                                    shadow-xl shadow-black/40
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
                                            size={24}
                                            className="text-white"
                                        />
                                    )}
                                </div>
                            </button>
                        )}
                    </AvatarEditor>
                </motion.div>

                {/* Main Content */}
                <div
                    className="
                        grid flex-1
                        grid-cols-[minmax(190px,0.8fr)_minmax(0,1.4fr)]
                        gap-7
                        px-8 pb-10 pt-[5rem]
                    "
                >
                    {/* Identity */}
                    <div className="min-w-0">
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h1
                                className="
                                    break-words
                                    text-2xl font-semibold
                                    tracking-tight text-white
                                "
                            >
                                {user?.fullname || "User"}
                            </h1>

                            <p
                                className="
                                    mt-2 break-all
                                    text-sm text-white/35
                                "
                            >
                                @{user?.username || "username"}
                            </p>

                            <p
                                className="
                                    mt-5 max-w-xs
                                    text-sm leading-relaxed
                                    text-white/40
                                "
                            >
                                {user?.bio || "No bio added yet."}
                            </p>

                            {/* Role */}
                            <div
                                className="
                                    mt-5 inline-flex items-center gap-2
                                    rounded-full
                                    border border-white/[0.08]
                                    bg-white/[0.035]
                                    px-3.5 py-2
                                    text-[10px] font-medium
                                    tracking-wide text-zinc-400
                                "
                            >
                                <ShieldCheck
                                    size={14}
                                    className="text-indigo-300/70"
                                />
                                {accountRole}
                            </div>
                        </motion.div>

                        <div
                            className="
                                mt-8 h-px w-full
                                bg-linear-to-r
                                from-white/[0.12]
                                to-transparent
                            "
                        />

                        {/* Account Summary */}
                        <div className="mt-5">
                            <p
                                className="
                                    text-[10px] font-semibold
                                    tracking-[0.2em]
                                    text-blue-300/40
                                "
                            >
                                ACCOUNT OVERVIEW
                            </p>

                            <h2
                                className="
                                    mt-2 text-lg font-semibold
                                    text-zinc-200
                                "
                            >
                                Your account
                            </h2>

                            <p
                                className="
                                    mt-2 text-xs leading-relaxed
                                    text-zinc-600
                                "
                            >
                                Manage and view your personal account
                                information.
                            </p>
                        </div>
                    </div>

                    {/* Information Cards */}
                    <div className="min-w-0">
                        <div className="mb-5">
                            <p
                                className="
                                    text-[10px] font-semibold
                                    tracking-[0.22em]
                                    text-blue-300/40
                                "
                            >
                                PERSONAL DETAILS
                            </p>

                            <h2
                                className="
                                    mt-2 text-xl font-semibold
                                    tracking-tight text-zinc-200
                                "
                            >
                                Account details
                            </h2>

                            <p className="mt-1 text-xs text-zinc-600">
                                Your registered account information
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <InfoCard
                                icon={<Mail size={18} />}
                                label="Email address"
                                value={user?.email || "Not available"}
                                delay={0.4}
                            />

                            <InfoCard
                                icon={<AtSign size={18} />}
                                label="Username"
                                value={user?.username || "Not selected"}
                                delay={0.5}
                            />

                            <InfoCard
                                icon={<CalendarDays size={18} />}
                                label="Joined"
                                value={accountDate}
                                delay={0.6}
                            />

                            <InfoCard
                                icon={<ShieldCheck size={18} />}
                                label="Account role"
                                value={accountRole}
                                delay={0.7}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </motion.section>
    );
}
