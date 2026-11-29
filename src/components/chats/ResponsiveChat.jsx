import { AnimatePresence } from "framer-motion";

import ChatView from "../../core/design/message/chatView";
import ChatList from "../../core/design/message/chatlist";

const ResponsiveChat = ({
    currentUser,
    users,
    conversations,
    isLoading,
    selectedChat,
    onSelectUser,
    onSelectConversation,
    onConversationCreated,
    onBack,
    refetchConversations,
}) => {
    return (
        <div className="
            mx-auto
            h-screen
            w-full
            max-w-3xl
            overflow-hidden
        ">

            <AnimatePresence mode="wait">

                {!selectedChat ? (
                    <ChatList
                        key="chat-list"
                        users={users}
                        conversations={conversations}
                        currentUser={currentUser}
                        isLoading={isLoading}
                        onSelectUser={onSelectUser}
                        onSelectConversation={onSelectConversation}
                    />
                ) : (
                    <ChatView
                        key={`user-${selectedChat.user.id}`}
                        user={selectedChat.user}
                        currentUser={currentUser}
                        conversationId={selectedChat.conversationId}
                        onBack={onBack}
                        onConversationCreated={onConversationCreated}
                        refetchConversations={refetchConversations}
                    />
                )}

            </AnimatePresence>

        </div>
    );
};

export default ResponsiveChat;