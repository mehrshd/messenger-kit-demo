
import { useRef } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { Reply } from "lucide-react";

export default function Message({
  text,
  time,
  own = false,
  edited = false,
  replyToMessage = null,
  selected = false,
  messageRef,
  onOpenActions,
  onReply,
  onJumpToReply,
  onSwipeProgress,
}) {
  const x = useMotionValue(0);
  const didSwipe = useRef(false);

  const direction = own ? -1 : 1;
  const threshold = 65;
  const maxDrag = 95;

  const handleDrag = (_, info) => {
    const progress = Math.min(
      Math.abs(info.offset.x) / threshold,
      1
    );

    onSwipeProgress?.(progress, direction);
  };

  const handleDragEnd = (_, info) => {
    const distance = info.offset.x * direction;

    if (distance >= threshold) {
      didSwipe.current = true;
      onReply?.();
    }

    onSwipeProgress?.(0, direction);

    animate(x, 0, {
      type: "spring",
      stiffness: 500,
      damping: 32,
    });

    if (didSwipe.current) {
      setTimeout(() => {
        didSwipe.current = false;
      }, 200);
    }
  };

  const handleClick = (event) => {
    if (didSwipe.current) return;

    onOpenActions?.(
      event.currentTarget.getBoundingClientRect()
    );
  };

  return (
    <motion.div
      ref={messageRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`
        flex w-full
        ${own ? "justify-end" : "justify-start"}
        ${selected ? "relative z-50" : ""}
      `}
    >
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{
          left: own ? -maxDrag : 0,
          right: own ? 0 : maxDrag,
        }}
        dragElastic={0.08}
        dragMomentum={false}
        style={{ x }}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        onClick={handleClick}
        className={`
          group relative max-w-[78%]
          cursor-pointer rounded-2xl
          px-4 py-2.5 shadow-sm
          touch-pan-y
          ${
            own
              ? "rounded-br-md bg-[#2563eb] text-white"
              : "rounded-bl-md border border-white/5 bg-white/5 text-white/90"
          }
          ${selected ? "ring-2 ring-white/30 shadow-2xl" : ""}
        `}
      >
        {/* Reply Icon */}
        <motion.div
          className={`
            pointer-events-none absolute top-1/2
            flex h-8 w-8 -translate-y-1/2
            items-center justify-center
            rounded-full bg-blue-500/20
            text-blue-400
          `}
          style={{
            opacity: Math.min(
              Math.abs(x.get()) / threshold,
              1
            ),
            [own ? "right" : "left"]: -42,
          }}
        >
          <Reply size={17} />
        </motion.div>

        {/* Reply Preview */}
        {replyToMessage && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onJumpToReply?.(replyToMessage._id);
            }}
            className={`
              mb-2 block w-full
              rounded-lg border-l-2
              px-3 py-2 text-left
              transition
              ${
                own
                  ? "border-white/60 bg-black/10 hover:bg-black/20"
                  : "border-blue-400 bg-white/5 hover:bg-white/10"
              }
            `}
          >
            <p className="text-[10px] font-semibold opacity-70">
              Replying to message
            </p>

            <p className="mt-0.5 line-clamp-2 text-xs opacity-80">
              {replyToMessage.body}
            </p>
          </button>
        )}

        {/* Message Body */}
        <p className="whitespace-pre-wrap break-words text-sm leading-6">
          {text}
        </p>

        {/* Time + Edited */}
        {(time || edited) && (
          <div
            className={`
              mt-1 flex items-center justify-end gap-1.5
              text-[10px]
              ${own ? "text-white/50" : "text-white/25"}
            `}
          >
            {edited && (
              <span className="italic">
                edited
              </span>
            )}

            {time}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
