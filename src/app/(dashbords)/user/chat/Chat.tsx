"use client";

import {
  Attachment,
  AttachmentPreview,
  AttachmentInfo,
  AttachmentRemove,
  Attachments,
} from "@/app/components/ai-elements/attachments";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputButton,
  PromptInputHeader,
  type PromptInputMessage,
  PromptInputSelect,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/app/components/ai-elements/prompt-input";
import { GlobeIcon } from "lucide-react";
import { useState, Fragment } from "react";
// For managing the chat state and interactions, we use the useChat hook from the AI SDK.
// It provides us with the current messages, the status of the chat, and a function to send new messages.
import { useChat } from "@ai-sdk/react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/app/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/app/components/ai-elements/message";
import { Loader } from "@/app/components/ai-elements/loader";
import { signOutAction } from "@/actions/AuthActions";

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments();

  if (attachments.files.length === 0) {
    return null;
  }

  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <Attachment
          data={attachment}
          key={attachment.id}
          onRemove={() => attachments.remove(attachment.id)}
        >
          <AttachmentPreview />
          <AttachmentRemove />
        </Attachment>
      ))}
    </Attachments>
  );
};

const models = [
  { id: "gpt-4o", name: "GPT-4o" },
  { id: "claude-opus-4-20250514", name: "Claude 4 Opus" },
];

export default function RAGChatBot() {
  const [text, setText] = useState<string>("");
  const [model, setModel] = useState<string>(models[0].id);
  const [useWebSearch, setUseWebSearch] = useState<boolean>(false);

  // Automatically connects to /api/chat and manages the chat state (messages, status, sending messages).
  const { messages, status, sendMessage } = useChat();

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);

    if (!(hasText || hasAttachments)) {
      return;
    }

    sendMessage(
      {
        text: message.text || "Sent with attachments",
        files: message.files,
      },
      /*{
        body: {
          model: model,
          webSearch: useWebSearch,
        },
      },*/
    );
    setText("");
  };

  return (
    <div className="max-w-4xl mx-auto p-4 relative size-full rounded-lg border h-[calc(90vh)]">
      <div className="flex flex-col h-full">
        {/* I- The messages with their scroll button */}
        <Conversation className="h-full rounded-md">
          {/* Where the messages are displayed */}
          <ConversationContent>
            {messages.map((message) => (
              <Message from={message.role} key={message.id}>
                <MessageContent>
                  {message.parts.map((part, i) => {
                    switch (part.type) {
                      case "text":
                        return (
                          <MessageResponse key={`${message.id}-${i}`}>
                            {part.text}
                          </MessageResponse>
                        );
                      default:
                        return null;
                    }
                  })}
                </MessageContent>
              </Message>
            ))}

            {(status === "submitted" || status === "streaming") && <Loader />}
          </ConversationContent>

          {/* The conversation scroll button that handles the scrolling of messages. It adds a button to scroll to the bottom of the conversation. */}
          <ConversationScrollButton />
        </Conversation>

        {/* II- The prompt input component with its tools */}
        <PromptInput
          onSubmit={handleSubmit}
          className="mt-4"
          globalDrop
          multiple
        >
          {/* It will contain the attachment files */}
          <PromptInputHeader className="">
            <PromptInputAttachmentsDisplay />
          </PromptInputHeader>

          {/* It will contain the prompt input text */}
          <PromptInputBody className="">
            <PromptInputTextarea
              className=""
              onChange={(e) => setText(e.target.value)}
              value={text}
            />
          </PromptInputBody>

          {/* It will contain the input tools like a model selector, the web search icon, the add file buttin */}
          <PromptInputFooter className="bg-amber-50">
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
              <PromptInputButton
                onClick={() => setUseWebSearch(!useWebSearch)}
                tooltip={{ content: "Search the web", shortcut: "⌘K" }}
                variant={useWebSearch ? "default" : "ghost"}
              >
                <GlobeIcon size={16} />
                <span>Search</span>
              </PromptInputButton>
              <PromptInputSelect
                onValueChange={(value) => {
                  setModel(value);
                }}
                value={model}
              >
                <PromptInputSelectTrigger>
                  <PromptInputSelectValue />
                </PromptInputSelectTrigger>
                <PromptInputSelectContent>
                  {models.map((model) => (
                    <PromptInputSelectItem key={model.id} value={model.id}>
                      {model.name}
                    </PromptInputSelectItem>
                  ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
            </PromptInputTools>
            <PromptInputSubmit disabled={!text && !status} status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
