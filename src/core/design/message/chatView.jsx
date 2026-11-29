
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { motion } from "framer-motion";

import {
  ArrowLeft,
  X,
  Check,
} from "lucide-react";

import {
  createConversation,
} from "../../services/api/chats/chatTs/Conversation";

import {
  getMessages,
  sendMessage,
  editMessage,
  deleteMessage,
} from "../../services/api/chats/chatTs/messages";

import Message from "./Message";
import MessageActions from "./MessageActions";

import {
  Avatar,
  Loading,
  SendIcon,
} from "./designChat";

import formatTime from "../../services/api/chats/formatTime";

const ChatView = ({
  user,
  currentUser,
  conversationId,
  onBack,
  onConversationCreated,
  refetchConversations,
}) => {
  const [text, setText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);

  const [swipeMotion, setSwipeMotion] = useState({
    messageId: null,
    adjacentId: null,
    offset: 0,
  });

  const queryClient = useQueryClient();

  const messageRefs = useRef(new Map());

  // Auto scroll references
  const messagesContainerRef = useRef(null);

  const isNearBottomRef = useRef(true);

  const previousConversationIdRef = useRef(conversationId);
  const previousMessageCountRef = useRef(0);

  const currentUserId =
    currentUser?.id ?? currentUser?.userId;

  const messagesQueryKey = [
    "messages",
    conversationId,
  ];

  // Get messages
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: messagesQueryKey,
    queryFn: () => getMessages(conversationId),
    enabled: Boolean(conversationId),
    refetchInterval: 1000,
  });

  // Normalize API response
  const rawMessages = (
    Array.isArray(data?.messages)
      ? data.messages
      : Array.isArray(data?.data?.messages)
        ? data.data.messages
        : Array.isArray(data)
          ? data
          : []
  );

  // Hide deleted messages and reverse order
  const messages = rawMessages
    .filter(
      (item) =>
        !item.deletedAt &&
        !item.deleted_at
    )
    .slice()
    .reverse();

  const lastMessageId =
    messages.length > 0
      ? String(
          messages[messages.length - 1]._id ??
          messages[messages.length - 1].id
        )
      : null;

  // Track user's scroll position
  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    isNearBottomRef.current = distanceFromBottom <= 120;
  };

  // Automatic scrolling
  useLayoutEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) return;

    const conversationChanged =
      previousConversationIdRef.current !== conversationId;

    const hasNewMessages =
      messages.length > previousMessageCountRef.current;

    // New conversation: always go to bottom
    if (conversationChanged) {
      container.scrollTop = container.scrollHeight;

      isNearBottomRef.current = true;
    }

    // New message: scroll only if user was near bottom
    else if (hasNewMessages && isNearBottomRef.current) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }

    previousConversationIdRef.current = conversationId;

    previousMessageCountRef.current = messages.length;

  }, [
    conversationId,
    messages.length,
    lastMessageId,
  ]);

  // Send message
  const sendMutation = useMutation({
    mutationFn: async ({ body, replyTo }) => {
      let activeConversationId = conversationId;

      if (!activeConversationId) {
        const createResult = await createConversation({
          targetUserId: user.id,
        });

        activeConversationId =
          createResult?.data?.conversationId;

        if (!activeConversationId) {
          throw new Error(
            "Conversation ID was not returned by the API."
          );
        }

        onConversationCreated?.(
          user.id,
          activeConversationId
        );
      }

      const result = await sendMessage(
        activeConversationId,
        {
          body,
          replyTo: replyTo ?? null,
        }
      );

      if (result?.success === false) {
        throw new Error(
          result.message || "Failed to send message"
        );
      }

      return {
        result,
        conversationId: activeConversationId,
      };
    },

    onSuccess: async ({
      conversationId: activeConversationId,
    }) => {
      setText("");
      setReplyingTo(null);

      await queryClient.invalidateQueries({
        queryKey: ["messages", activeConversationId],
      });

      await refetchConversations?.();
    },

    onError: (error) => {
      console.error("Send message failed:", error);
    },
  });

  // Edit message
  const editMutation = useMutation({
    mutationFn: async ({ messageId, body }) => {
      const result = await editMessage(
        conversationId,
        messageId,
        { body }
      );

      if (result?.success === false) {
        throw new Error(
          result.message || "Failed to edit message"
        );
      }

      return result;
    },

    onSuccess: async () => {
      setText("");
      setEditingMessage(null);

      await queryClient.invalidateQueries({
        queryKey: messagesQueryKey,
      });
    },

    onError: (error) => {
      console.error("Edit message failed:", error);
    },
  });

  // Delete message
  const deleteMutation = useMutation({
    mutationFn: async (messageId) => {
      const result = await deleteMessage(
        conversationId,
        messageId
      );

      if (result?.success === false) {
        throw new Error(
          result.message || "Failed to delete message"
        );
      }

      return result;
    },

    onSuccess: async (_, messageId) => {
      // Remove the message from React Query cache
      queryClient.setQueryData(
        messagesQueryKey,
        (old) => {
          if (!old) return old;

          const removeMessage = (items) =>
            items.filter(
              (item) =>
                String(item._id ?? item.id) !==
                String(messageId)
            );

          if (Array.isArray(old.messages)) {
            return {
              ...old,
              messages: removeMessage(old.messages),
            };
          }

          if (Array.isArray(old.data?.messages)) {
            return {
              ...old,
              data: {
                ...old.data,
                messages: removeMessage(
                  old.data.messages
                ),
              },
            };
          }

          if (Array.isArray(old)) {
            return removeMessage(old);
          }

          return old;
        }
      );

      await queryClient.invalidateQueries({
        queryKey: messagesQueryKey,
      });

      await refetchConversations?.();
    },

    onError: (error) => {
      console.error("Delete message failed:", error);
    },
  });

  // Message actions
  const handleOpenActions = (message, rect) => {
    setSelectedMessage(message);
    setAnchorRect(rect);
  };

  const handleCloseActions = () => {
    setSelectedMessage(null);
    setAnchorRect(null);
  };

  // Reply
  const handleReply = (message) => {
    setEditingMessage(null);
    setText("");
    setReplyingTo(message);
    handleCloseActions();
  };

  // Start editing
  const handleEdit = (message) => {
    setEditingMessage(message);
    setReplyingTo(null);
    setText(message.body ?? "");
    handleCloseActions();
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingMessage(null);
    setText("");
  };

  // Delete
  const handleDelete = (message) => {
    handleCloseActions();

    if (!conversationId || !message?._id) return;

    deleteMutation.mutate(String(message._id));
  };

  // Swipe animation
  const handleSwipeProgress = (
    messageId,
    adjacentId,
    progress,
    direction
  ) => {
    setSwipeMotion({
      messageId,
      adjacentId,
      offset: progress * 28 * -direction,
    });
  };

  // Jump to original message
  const handleJumpToReply = (targetId) => {
    if (!targetId) return;

    const target = messageRefs.current.get(
      String(targetId)
    );

    target?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  // Send or save edit
  const handleSend = () => {
    const content = text.trim();

    if (!content) return;

    if (editingMessage) {
      if (
        content === editingMessage.body ||
        editMutation.isPending
      ) {
        return;
      }

      editMutation.mutate({
        messageId: String(editingMessage._id),
        body: content,
      });

      return;
    }

    if (sendMutation.isPending) return;

    sendMutation.mutate({
      body: content,
      replyTo: replyingTo?._id ?? null,
    });
  };

  const isSubmitting =
    sendMutation.isPending ||
    editMutation.isPending;

  return (
    <motion.section
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.25 }}
      className="
        relative flex h-full min-h-0
        flex-col overflow-hidden
      "
    >
      {/* Header */}

      <header
        className="
          flex shrink-0 items-center gap-3
          border-b border-white/6
          px-4 py-3 md:px-6 md:py-4
        "
      >
        <button
          type="button"
          onClick={onBack}
          className="
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-full text-white/45
            transition hover:bg-white/5 hover:text-white
            md:h-10 md:w-10
          "
        >
          <ArrowLeft size={20} />
        </button>

        <Avatar
          src={
            user.avatar
              ? `${import.meta.env.VITE_API_URL}${user.avatar}`
              : ""
          }
          name={user.fullname}
        />

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold md:text-base">
            {user.fullname}
          </h2>

          <p className="truncate text-[11px] text-white/30 md:text-xs">
            {user.username
              ? `@${user.username}`
              : user.email}
          </p>
        </div>
      </header>

      {/* Messages */}

      <div
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="
          relative min-h-0 flex-1
          overflow-x-hidden overflow-y-auto
          px-4 py-5 md:px-8 md:py-8
        "
      >
        {!conversationId ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-white/20">
              Start a conversation
            </p>
          </div>
        ) : isLoading ? (
          <Loading />
        ) : isError ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-red-400/70">
              Failed to load messages.
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-white/20">
              No messages yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 md:gap-3">
            {messages.map((item, index) => {
              const messageId = String(
                item._id ?? item.id
              );

              const isOwn =
                String(
                  item.senderId ?? item.sender_id
                ) === String(currentUserId);

              const adjacentMessage =
                messages
                  .slice(index + 1)
                  .find((candidate) => {
                    const candidateIsOwn =
                      String(
                        candidate.senderId ??
                        candidate.sender_id
                      ) === String(currentUserId);

                    return candidateIsOwn !== isOwn;
                  }) ??
                messages
                  .slice(0, index)
                  .reverse()
                  .find((candidate) => {
                    const candidateIsOwn =
                      String(
                        candidate.senderId ??
                        candidate.sender_id
                      ) === String(currentUserId);

                    return candidateIsOwn !== isOwn;
                  });

              const adjacentId = adjacentMessage
                ? String(
                    adjacentMessage._id ??
                    adjacentMessage.id
                  )
                : null;

              const adjacentOffset =
                swipeMotion.adjacentId === messageId
                  ? swipeMotion.offset
                  : 0;

              return (
                <motion.div
                  key={messageId}
                  animate={{ x: adjacentOffset }}
                  transition={{
                    type: "spring",
                    stiffness: 450,
                    damping: 32,
                  }}
                >
                  <Message
                    messageRef={(element) => {
                      if (element) {
                        messageRefs.current.set(
                          messageId,
                          element
                        );
                      } else {
                        messageRefs.current.delete(
                          messageId
                        );
                      }
                    }}
                    text={
                      item.body ??
                      item.content ??
                      item.message ??
                      item.text
                    }
                    time={formatTime(
                      item.createdAt ??
                      item.created_at
                    )}
                    edited={Boolean(
                      item.editedAt ??
                      item.edited_at
                    )}
                    own={isOwn}
                    replyToMessage={item.replyToMessage}
                    selected={
                      String(selectedMessage?._id) ===
                      messageId
                    }
                    onOpenActions={(rect) =>
                      handleOpenActions(item, rect)
                    }
                    onReply={() => handleReply(item)}
                    onJumpToReply={handleJumpToReply}
                    onSwipeProgress={(
                      progress,
                      direction
                    ) =>
                      handleSwipeProgress(
                        messageId,
                        adjacentId,
                        progress,
                        direction
                      )
                    }
                  />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Message Actions */}

      {selectedMessage && anchorRect && (
        <MessageActions
          message={{
            ...selectedMessage,
            own:
              String(
                selectedMessage.senderId ??
                selectedMessage.sender_id
              ) === String(currentUserId),
          }}
          anchorRect={anchorRect}
          onReply={handleReply}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onClose={handleCloseActions}
        />
      )}

      {/* Mutation Errors */}

      {(sendMutation.isError ||
        editMutation.isError ||
        deleteMutation.isError) && (
        <div className="px-4 pb-2">
          <p className="text-xs text-red-400">
            {(
              sendMutation.error ||
              editMutation.error ||
              deleteMutation.error
            )?.message || "Something went wrong."}
          </p>
        </div>
      )}

      {/* Input */}

      <div
        className="
          shrink-0 border-t border-white/6
          p-3 md:p-5
        "
      >
        {/* Edit Preview */}

        {editingMessage && (
          <div
            className="
              mb-3 flex items-center gap-3
              rounded-xl border border-blue-400/15
              bg-blue-500/[0.06] px-3 py-2
            "
          >
            <div className="h-9 w-1 shrink-0 rounded-full bg-blue-500" />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-blue-400">
                Editing message
              </p>

              <p className="truncate text-xs text-white/50">
                {editingMessage.body}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancelEdit}
              className="
                rounded-full p-1.5
                text-white/40 transition
                hover:bg-white/10 hover:text-white
              "
              title="Cancel editing"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Reply Preview */}

        {replyingTo && !editingMessage && (
          <div
            className="
              mb-3 flex items-center gap-3
              rounded-xl border border-white/10
              bg-white/[0.04] px-3 py-2
            "
          >
            <div className="h-9 w-1 shrink-0 rounded-full bg-blue-500" />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-blue-400">
                Replying to message
              </p>

              <p className="truncate text-xs text-white/50">
                {replyingTo.body}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="
                rounded-full p-1.5
                text-white/40 transition
                hover:bg-white/10 hover:text-white
              "
              title="Cancel reply"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Message Input */}

        <div
          className="
            flex items-center gap-2
            rounded-2xl border border-white/[0.07]
            bg-white/[0.035] p-1.5
            backdrop-blur-xl
            md:rounded-3xl md:p-2
          "
        >
          <input
            type="text"
            value={text}
            onChange={(event) =>
              setText(event.target.value)
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey
              ) {
                event.preventDefault();
                handleSend();
              }

              if (
                event.key === "Escape" &&
                editingMessage
              ) {
                handleCancelEdit();
              }
            }}
            disabled={isSubmitting}
            placeholder={
              editingMessage
                ? "Edit your message..."
                : "Write a message..."
            }
            className="
              min-w-0 flex-1 bg-transparent
              px-3 py-2 text-sm text-white
              outline-none placeholder:text-white/20
              md:px-4
            "
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={
              !text.trim() ||
              isSubmitting ||
              (
                editingMessage &&
                text.trim() === editingMessage.body
              )
            }
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-xl bg-white/8
              text-white/60 transition
              hover:bg-white/13 hover:text-white
              disabled:opacity-30
              md:h-10 md:w-10 md:rounded-2xl
            "
            title={editingMessage ? "Save edit" : "Send message"}
          >
            {editingMessage ? (
              <Check size={19} />
            ) : (
              <SendIcon />
            )}
          </button>
        </div>
      </div>
    </motion.section>
  );
};

export default ChatView;
