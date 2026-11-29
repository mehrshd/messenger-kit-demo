import api from "../../client";

export interface SendMessageData {
    body: string;
    replyTo?: string | null;
}

export interface GetMessagesOptions {
    limit?: number;
    before?: string;
}

export interface EditMessageData {
    body: string;
}

const sendMessage = (
    conversationId: number,
    data: SendMessageData
) => {
    return api.chat.sendMessage(conversationId, data);
};

const getMessages = (
    conversationId: number,
    options: GetMessagesOptions = {}
) => {
    return api.chat.getMessages(conversationId, options);
};

const editMessage = (
    conversationId: number,
    messageId: string,
    data: EditMessageData
) => {
    return api.chat.editMessage(
        conversationId,
        messageId,
        data
    );
};

const deleteMessage = (
    conversationId: number,
    messageId: string
) => {
    return api.chat.deleteMessage(
        conversationId,
        messageId
    );
};

export {
    sendMessage,
    getMessages,
    editMessage,
    deleteMessage,
};