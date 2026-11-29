
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import Notification from "../../../../core/design/notification";
import updateProfile from "../../../../core/services/api/updateAccount/updateProfileServices/updateProfile";

const fields = [
  {
    id: "fullname",
    title: "Update Name",
    placeholder: "Enter your name",
  },
  {
    id: "username",
    title: "Update Username",
    placeholder: "Enter your username",
  },
  {
    id: "bio",
    title: "Update Bio",
    placeholder: "Write something about yourself",
  },
  {
    id: "avatar",
    title: "Update Profile Picture",
    placeholder: "Choose an image",
  },
];

const UpdateProfile = ({ user }) => {
  const navigate = useNavigate();

  const [activeField, setActiveField] = useState(null);

  const [values, setValues] = useState({
    fullname: user?.fullname || "",
    username: user?.username || "",
    bio: user?.bio || "",
  });

  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [notification, setNotification] = useState({
    id: 0,
    message: "",
    type: "",
  });

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const selectedField = fields.find(
    (field) => field.id === activeField
  );

  // Update Profile Mutation
  const updateProfileMutation = useMutation({
    mutationFn: updateProfile,

    onSuccess: (data) => {
      setNotification((prev) => ({
        id: prev.id + 1,
        message: data.message,
        type: data.success ? "success" : "error",
      }));

      if (data.success) {
        setActiveField(null);
        setAvatar(null);
        setAvatarPreview(null);
      }
    },

    onError: (error) => {
      setNotification((prev) => ({
        id: prev.id + 1,
        message: error.message || "Something went wrong.",
        type: "error",
      }));
    },
  });

  // Handle Text Changes
  const handleChange = (e) => {
    const value =
      activeField === "bio"
        ? e.target.value.slice(0, 50)
        : e.target.value;

    setValues((prev) => ({
      ...prev,
      [activeField]: value,
    }));
  };

  // Handle Avatar Selection
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotification((prev) => ({
        id: prev.id + 1,
        message: "Please select a valid image.",
        type: "error",
      }));

      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setNotification((prev) => ({
        id: prev.id + 1,
        message: "Image size must not exceed 2MB.",
        type: "error",
      }));

      e.target.value = "";
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));

    e.target.value = "";
  };

  // Back Navigation
  const handleBack = () => {
    if (activeField) {
      setActiveField(null);
      setAvatar(null);
      setAvatarPreview(null);
      return;
    }

    navigate("/Dashboard/settings");
  };

  // Submit Update
  const handleUpdate = () => {
    const formData = new FormData();

    if (activeField === "avatar") {
      if (!avatar) return;

      formData.append("avatar", avatar);
    } else {
      const value = values[activeField]?.trim();

      if (!value) return;

      formData.append(activeField, value);
    }

    updateProfileMutation.mutate(formData);
  };

  return (
    <main className="relative h-full overflow-hidden bg-[#060b14] text-white">

      {/* Notification */}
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
        disabled={updateProfileMutation.isPending}
        className="
          z-30 mt-6 ml-6 mb-1
          flex h-10 w-10 shrink-0
          cursor-pointer items-center justify-center
          rounded-xl border border-white/8
          bg-white/4 text-zinc-400
          transition-colors duration-200
          hover:bg-white/[0.07] hover:text-white
          disabled:pointer-events-none disabled:opacity-50
        "
      >
        <ArrowLeft size={18} />
      </motion.button>

      <div className="mx-auto flex h-full w-full max-w-2xl flex-col p-4 lg:p-6">

        {/* Header */}
        <div className="pb-5">
          <h1 className="text-md font-semibold md:text-lg lg:text-xl">
            Update Profile
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            {selectedField?.title || "Choose what you want to update"}
          </p>
        </div>

        <AnimatePresence mode="wait">

          {/* Fields Menu */}
          {!activeField ? (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-2"
            >
              {fields.map((field) => (
                <motion.button
                  key={field.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveField(field.id)}
                  className="
                    flex w-full cursor-pointer
                    items-center justify-between
                    rounded-2xl border border-white/10
                    bg-white/[0.035] p-4 text-left
                    transition hover:bg-white/6
                  "
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {field.title}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {field.placeholder}
                    </p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-zinc-500"
                  />
                </motion.button>
              ))}
            </motion.div>
          ) : (

            /* Editor */
            <motion.form
              key="editor"
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{
                duration: 0.3,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdate();
              }}
            >

              {/* Editor Fields */}
              <div className="flex items-end gap-2">

                {/* Avatar Field */}
                {activeField === "avatar" ? (
                  <label
                    className="
                      group flex min-w-0 flex-1
                      cursor-pointer items-center gap-3
                      rounded-2xl border border-white/10
                      bg-white/4 p-2
                      transition-all duration-200
                      hover:border-blue-500/30
                      hover:bg-white/6
                    "
                  >
                    {/* Image Preview */}
                    <div
                      className="
                        relative h-12 w-12 shrink-0
                        overflow-hidden rounded-xl
                        border border-white/10
                        bg-white/5
                      "
                    >
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="
                          flex h-full w-full
                          items-center justify-center
                          text-zinc-500
                        ">
                          <ImagePlus size={21} />
                        </div>
                      )}

                      <div className="
                        absolute inset-0
                        flex items-center justify-center
                        bg-black/40 opacity-0
                        transition group-hover:opacity-100
                      ">
                        <ImagePlus
                          size={17}
                          className="text-white"
                        />
                      </div>
                    </div>

                    {/* File Information */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {avatar?.name || "Profile Picture"}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {avatar
                          ? `${(avatar.size / 1024).toFixed(0)} KB · Ready to upload`
                          : "Choose an image · Maximum 2MB"}
                      </p>
                    </div>

                    {/* Browse */}
                    <span className="
                      mr-1 shrink-0 rounded-xl
                      border border-white/10
                      bg-white/5 px-3 py-2
                      text-xs text-zinc-400
                      transition group-hover:text-white
                    ">
                      Browse
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      disabled={updateProfileMutation.isPending}
                      className="hidden"
                    />
                  </label>
                ) : activeField === "bio" ? (

                  /* Bio Field */
                  <div className="
                    relative min-w-0 flex-1
                    rounded-2xl border border-white/10
                    bg-white/4 transition
                    focus-within:border-blue-500/40
                    focus-within:bg-white/6
                  ">
                    <textarea
                      autoFocus
                      value={values.bio}
                      onChange={handleChange}
                      disabled={updateProfileMutation.isPending}
                      placeholder="Write something about yourself..."
                      maxLength={50}
                      rows={3}
                      className="
                        block w-full resize-none
                        bg-transparent px-4 pt-3 pb-7
                        text-sm text-white outline-none
                        placeholder:text-zinc-600
                        disabled:opacity-50
                      "
                    />

                    <span className="
                      absolute bottom-3 right-4
                      text-[11px] tabular-nums
                      text-zinc-500
                    ">
                      {values.bio.length}/50
                    </span>
                  </div>

                ) : (

                  /* Name & Username Fields */
                  <input
                    autoFocus
                    value={values[activeField]}
                    onChange={handleChange}
                    disabled={updateProfileMutation.isPending}
                    placeholder={selectedField.placeholder}
                    className="
                      h-12 min-w-0 flex-1 rounded-2xl
                      border border-white/10 bg-white/4
                      px-4 text-sm text-white
                      outline-none transition
                      placeholder:text-zinc-600
                      focus:border-blue-500/40
                      focus:bg-white/6
                      disabled:opacity-50
                    "
                  />
                )}

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.9 }}
                  disabled={
                    updateProfileMutation.isPending ||
                    (activeField === "avatar"
                      ? !avatar
                      : !values[activeField]?.trim())
                  }
                  className="
                    flex h-12 w-12 shrink-0
                    cursor-pointer items-center justify-center
                    rounded-2xl bg-blue-500 text-white
                    shadow-lg shadow-blue-500/20
                    transition hover:bg-blue-400
                    disabled:pointer-events-none disabled:opacity-50
                  "
                >
                  <ArrowRight size={19} />
                </motion.button>

              </div>

              {/* Helper Text */}
              <p className="mt-3 px-1 text-xs text-zinc-600">
                {updateProfileMutation.isPending
                  ? "Updating..."
                  : activeField === "avatar"
                    ? "Maximum image size: 2MB"
                    : activeField === "bio"
                      ? "Maximum 50 characters"
                      : "Press Enter to update"}
              </p>

            </motion.form>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
};

export default UpdateProfile;
