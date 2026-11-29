import api from "../../client";

export interface CreateConversationData {
    targetUserId: number;
}

const createConversation = (data: CreateConversationData) => {
    return api.chat.createConversation(data);
};

const getConversations = () => {
    return api.chat.getConversations();
};

export {
    createConversation,
    getConversations,
};