
import { useState } from "react";
import { motion } from "framer-motion";

import {
    AtSign,
    CalendarDays,
    Mail,
    ImagePlus,
    ShieldCheck,
} from "lucide-react";

import { InfoCard } from "../../../../core/design/infoCard";
import updateProfile from "../../../../core/services/api/updateAccount/updateProfileServices/updateProfile";
import AvatarEditor from "../../getCroppedImage/AvatarEditor";

export default function PC({ user }) {
    const [avatar, setAvatar] = useState(user.avatar);

    const avatarUrl = avatar
        ? `${import.meta.env.VITE_API_URL}${avatar}`
        : "/iconUserr.png";

    const joinedDate = user.created_at
        ? new Date(user.created_at).toLocaleDateString("en-CA")
        : "Unknown";

    return (
        <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8">

            <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="
                    relative mx-auto flex min-h-[calc(100vh-3rem)] w-full
                    flex-col
                    rounded-3xl
                    border border-white/[0.07]
                    bg-[#0a101b]
                    shadow-2xl shadow-black/30
                "
            >

                {/* Decorative Banner */}
                <div className="
                    relative h-36 shrink-0 overflow-hidden
                    rounded-t-3xl
                    border-b border-white/[0.04]
                    bg-[#101a2b]
                    sm:h-44
                ">

                    <div className="
                        absolute -left-16 -top-32
                        h-80 w-80 rounded-full
                        bg-blue-500/[0.12] blur-[90px]
                    " />

                    <div className="
                        absolute -right-12 -top-24
                        h-72 w-72 rounded-full
                        bg-purple-500/[0.10] blur-[90px]
                    " />

                    <div className="
                        absolute inset-0
                        bg-linear-to-b
                        from-transparent
                        via-transparent
                        to-[#0a101b]/80
                    " />

                    <div className="
                        absolute right-6 top-6
                        flex items-center gap-2
                        rounded-full border border-white/[0.08]
                        bg-black/15 px-3 py-1.5
                        text-[10px] font-medium
                        tracking-wider text-white/35
                        backdrop-blur-xl
                    ">
                        <span className="
                            h-1.5 w-1.5 rounded-full
                            bg-emerald-400/80
                        " />
                        PROFILE
                    </div>

                </div>

                {/* Profile Identity */}
                <div className="relative flex-1 px-6 pb-8 sm:px-9 lg:px-12">

                    <div className="
                        -mt-14 flex flex-col
                        items-start gap-5
                        sm:-mt-16 sm:flex-row
                        sm:items-end sm:justify-between
                    ">

                        {/* Avatar */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                delay: 0.15,
                                type: "spring",
                                stiffness: 170,
                                damping: 18,
                            }}
                            className="relative shrink-0"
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
                                            sm:h-32 sm:w-32
                                        "
                                    >

                                        <img
                                            src={avatarUrl}
                                            alt="Profile avatar"
                                            className="
                                                h-full w-full
                                                rounded-full
                                                object-cover
                                                transition duration-300
                                                group-hover:scale-105
                                                group-hover:brightness-50
                                            "
                                        />

                                        <div className="
                                            absolute inset-0
                                            flex items-center
                                            justify-center
                                            rounded-full
                                            bg-black/20
                                            opacity-0
                                            transition duration-200
                                            group-hover:opacity-100
                                        ">
                                            {loading ? (
                                                <span className="
                                                    h-6 w-6 animate-spin
                                                    rounded-full
                                                    border-2 border-white/30
                                                    border-t-white
                                                " />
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

                        {/* Name and Bio */}
                        <div className="
                            min-w-0 flex-1
                            pb-1
                            sm:pb-2 -mb-5
                        ">

                            <motion.h1
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.25 }}
                                className="
                                    truncate text-2xl
                                    font-semibold tracking-tight
                                    text-white sm:text-3xl
                                "
                            >
                                {user.fullname}
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="
                                    mt-2 max-w-xl
                                    text-sm leading-relaxed
                                    text-zinc-500
                                "
                            >
                                {user.bio || "No bio added yet."}
                            </motion.p>

                        </div>

                        {/* Role */}
                        <motion.div
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="
                                mb-2 inline-flex shrink-0
                                items-center gap-2
                                rounded-full
                                border border-white/[0.08]
                                bg-white/[0.035]
                                px-3.5 py-2
                                text-xs font-medium
                                text-zinc-400
                            "
                        >
                            <ShieldCheck
                                size={14}
                                className="text-indigo-300/70"
                            />
                            {user.role}
                        </motion.div>

                    </div>

                    {/* Divider */}
                    <div className="
                        my-8 h-px w-full
                        bg-linear-to-r
                        from-transparent
                        via-white/[0.09]
                        to-transparent
                    " />

                    {/* Account Details */}
                    <div className="mx-auto w-full max-w-7xl space-y-5">

                        <div className="
                            flex items-center
                            justify-between gap-3
                        ">
                            <div>
                                <h2 className="
                                    text-sm font-semibold
                                    tracking-wide text-zinc-200
                                ">
                                    Account details
                                </h2>

                                <p className="
                                    mt-1 text-xs text-zinc-600
                                ">
                                    Your personal account information
                                </p>
                            </div>

                            <span className="
                                hidden text-[10px]
                                tracking-widest text-zinc-600
                                sm:block
                            ">
                                PERSONAL INFORMATION
                            </span>
                        </div>

                        <div className="
                            grid grid-cols-1 gap-3
                            sm:grid-cols-2
                            lg:grid-cols-3
                        ">

                            <InfoCard
                                icon={<Mail size={17} />}
                                label="Email address"
                                value={user.email}
                                delay={0.35}
                            />

                            <InfoCard
                                icon={<AtSign size={17} />}
                                label="Username"
                                value={user.username || "Not selected"}
                                delay={0.4}
                            />

                            <InfoCard
                                icon={<CalendarDays size={17} />}
                                label="Joined"
                                value={joinedDate}
                                delay={0.45}
                            />

                        </div>

                    </div>

                </div>

            </motion.section>

        </div>
    );
}
