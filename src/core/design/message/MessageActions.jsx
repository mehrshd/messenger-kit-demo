
import {
  Reply,
  Pencil,
  Trash2,
} from "lucide-react";

export default function MessageActions({
  message,
  anchorRect,
  onReply,
  onEdit,
  onDelete,
  onClose,
}) {
  if (!message || !anchorRect) return null;

  const menuWidth = 176;
  const menuHeight = message.own ? 144 : 56;

  const left = Math.max(
    12,
    Math.min(
      anchorRect.left,
      window.innerWidth - menuWidth - 12
    )
  );

  const top =
    anchorRect.bottom + menuHeight + 12 > window.innerHeight
      ? Math.max(12, anchorRect.top - menuHeight - 8)
      : anchorRect.bottom + 8;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className="
          fixed z-[60] w-44
          overflow-hidden rounded-xl
          border border-white/10
          bg-[#171923] p-1.5
          shadow-2xl
        "
        style={{ left, top }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onReply(message)}
          className="
            flex w-full items-center gap-3
            rounded-lg px-3 py-2.5
            text-sm text-white/80
            transition hover:bg-white/8 hover:text-white
          "
        >
          <Reply size={16} />
          Reply
        </button>

        {message.own && (
          <>
            <button
              type="button"
              onClick={() => onEdit(message)}
              className="
                flex w-full items-center gap-3
                rounded-lg px-3 py-2.5
                text-sm text-white/80
                transition hover:bg-white/8 hover:text-white
              "
            >
              <Pencil size={16} />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(message)}
              className="
                flex w-full items-center gap-3
                rounded-lg px-3 py-2.5
                text-sm text-red-400
                transition hover:bg-red-500/10
              "
            >
              <Trash2 size={16} />
              Delete
            </button>
          </>
        )}
      </div>
    </>
  );
}
