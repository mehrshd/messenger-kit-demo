import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import ResponsiveChat from "./ResponsiveChat";
import DesktopChat from "./DesktopChat";

import getUsers from "../../core/services/api/getUsers";

import {
    getConversations,
} from "../../core/services/api/chats/chatTs/Conversation";

export default function PrivateChat() {
    const [selectedChat, setSelectedChat] = useState(null);

    const {
        data: conversationsResponse,
        isLoading: conversationsLoading,
        isError: conversationsError,
        refetch: refetchConversations,
    } = useQuery({
        queryKey: ["conversations"],
        queryFn: getConversations,
        refetchInterval: 1000,
    });

    // Extract backend successResponse.data
    const conversationsData =
        conversationsResponse?.data ?? conversationsResponse;

    // Current authenticated user from backend
    const currentUser =
        conversationsData?.currentUser ?? null;

    const {
        data: usersResponse,
        isLoading: usersLoading,
        isError: usersError,
    } = useQuery({
        queryKey: ["users"],
        queryFn: getUsers,
        enabled: Boolean(currentUser?.id),
    });

    // Extract users response
    const usersData = usersResponse?.data ?? usersResponse;

    const users = Array.isArray(usersData)
        ? usersData
        : usersData?.users ?? [];

    const conversations = Array.isArray(
        conversationsData?.conversations
    )
        ? conversationsData.conversations
        : [];

    const isLoading =
        conversationsLoading || usersLoading;

    const isError =
        conversationsError || usersError;

    // Select user to open a private chat
    const handleSelectUser = (user) => {
        setSelectedChat({
            user,
            conversationId: null,
        });
    };

    // Select an existing conversation
      const handleSelectConversation = (conversation) => {
        const user = users.find(
          (item) =>
            String(item.id) === String(conversation.other_user_id)
        );

        if (!user) {
          console.error("Conversation user not found:", conversation);
          return;
        }

        setSelectedChat({
          user,
          conversationId: conversation.conversation_id,
        });
      };

    // Update selected chat after creating a conversation
    const handleConversationCreated = (
        userId,
        conversationId
    ) => {
        setSelectedChat((current) => {
            if (
                !current ||
                String(current.user.id) !== String(userId)
            ) {
                return current;
            }

            return {
                ...current,
                conversationId,
            };
        });
    };

    // Return to chat list
    const handleBack = () => {
        setSelectedChat(null);
    };

    if (conversationsLoading) {
        return (
            <main className="
                flex min-h-screen
                items-center justify-center
                bg-[#060b14]
                text-white
            ">
                <p className="text-sm text-white/40">
                    Loading chats...
                </p>
            </main>
        );
    }

    if (isError) {
        return (
            <main className="
                flex min-h-screen
                items-center justify-center
                bg-[#060b14]
                text-white
            ">
                <p className="text-sm text-white/40">
                    Failed to load chats.
                </p>
            </main>
        );
    }

    if (!currentUser?.id) {
        return (
            <main className="
                flex min-h-screen
                items-center justify-center
                bg-[#060b14]
                text-white
            ">
                <p className="text-sm text-white/40">
                    Current user information is missing.
                </p>
            </main>
        );
    }

    return (
        <main className="
            min-h-screen
            bg-[#060b14]
            text-white
        ">
            <div className="block lg:hidden">
                <ResponsiveChat
                    currentUser={currentUser}
                    users={users}
                    conversations={conversations}
                    isLoading={isLoading}
                    selectedChat={selectedChat}
                    onSelectUser={handleSelectUser}
                    onSelectConversation={handleSelectConversation}
                    onConversationCreated={handleConversationCreated}
                    onBack={handleBack}
                    refetchConversations={refetchConversations}
                />
            </div>

            <div className="hidden lg:block">
                <DesktopChat
                    currentUser={currentUser}
                    users={users}
                    conversations={conversations}
                    isLoading={isLoading}
                    selectedChat={selectedChat}
                    onSelectUser={handleSelectUser}
                    onSelectConversation={handleSelectConversation}
                    onConversationCreated={handleConversationCreated}
                    onBack={handleBack}
                    refetchConversations={refetchConversations}
                />
            </div>
        </main>
    );
}