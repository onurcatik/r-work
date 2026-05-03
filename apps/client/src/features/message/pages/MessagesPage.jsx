import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { messageApi } from "@/features/message/api.js";
import { queryClient } from "@/shared/api/query-client.js";
import { formatName, getEntityId, getInitials } from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";
import { useUiStore } from "@/state/ui-store.js";

function MessageBubble({ isOwn, text }) {
  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-xl rounded-[22px] px-4 py-3 text-sm leading-7 ${
          isOwn ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"
        }`}
      >
        {text}
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const [searchParams] = useSearchParams();
  const pushToast = useUiStore((state) => state.pushToast);
  const user = useAuthStore((state) => state.session?.user);
  const [draft, setDraft] = useState("");
  const composeConversationId = searchParams.get("conversationId") || "";
  const composeRecipientId = searchParams.get("recipientId") || "";
  const composeGigId = searchParams.get("gigId") || "";
  const composeSellerName = searchParams.get("sellerName") || "";

  const conversationsQuery = useQuery({
    queryKey: ["messages", "conversations"],
    queryFn: messageApi.listConversations
  });

  const [selectedConversationId, setSelectedConversationId] = useState(composeConversationId);

  useEffect(() => {
    if (composeConversationId) {
      setSelectedConversationId(composeConversationId);
      return;
    }

    if (!selectedConversationId && conversationsQuery.data?.length) {
      setSelectedConversationId(conversationsQuery.data[0].conversationId);
    }
  }, [composeConversationId, conversationsQuery.data, selectedConversationId]);

  const activeConversation = useMemo(
    () =>
      (conversationsQuery.data || []).find(
        (conversation) => conversation.conversationId === selectedConversationId
      ) || null,
    [conversationsQuery.data, selectedConversationId]
  );

  const messagesQuery = useQuery({
    queryKey: ["messages", "thread", selectedConversationId],
    queryFn: () => messageApi.getConversationMessages(selectedConversationId),
    enabled: Boolean(selectedConversationId)
  });

  const sendMessageMutation = useMutation({
    mutationFn: messageApi.sendMessage,
    onSuccess: async () => {
      setDraft("");
      await queryClient.invalidateQueries({ queryKey: ["messages", "conversations"] });
      await queryClient.invalidateQueries({
        queryKey: ["messages", "thread", selectedConversationId]
      });
      pushToast({
        title: "Message sent",
        description: "Conversation has been updated in real time.",
        tone: "success"
      });
    },
    onError: (error) => {
      pushToast({
        title: "Message failed",
        description: error.message,
        tone: "danger"
      });
    }
  });

  const recipientIds = useMemo(() => {
    if (composeRecipientId && selectedConversationId === composeConversationId) {
      return [composeRecipientId];
    }

    const participants = activeConversation?.participants || [];
    return participants
      .map((participant) => getEntityId(participant.user))
      .filter((participantId) => participantId && participantId !== user?.id);
  }, [
    activeConversation?.participants,
    composeConversationId,
    composeRecipientId,
    selectedConversationId,
    user?.id
  ]);

  const activeTitle = activeConversation?.gig?.title
    || activeConversation?.contract?.title
    || activeConversation?.project?.title
    || composeSellerName
    || "Conversation";

  return (
    <div className="grid gap-6 pb-8 xl:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
            Messages
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950">
            Buyer and seller conversations
          </h1>
        </div>

        {conversationsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div className="h-20 animate-pulse rounded-[22px] bg-slate-100" key={index} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {composeConversationId && !activeConversation ? (
              <button
                className="w-full rounded-[22px] border border-emerald-200 bg-emerald-50 p-4 text-left"
                onClick={() => setSelectedConversationId(composeConversationId)}
                type="button"
              >
                <p className="text-sm font-semibold text-slate-950">
                  New conversation with {composeSellerName || "seller"}
                </p>
                <p className="mt-1 text-sm text-slate-600">Gig context is prefilled and ready.</p>
              </button>
            ) : null}

            {(conversationsQuery.data || []).map((conversation) => {
              const title =
                conversation.gig?.title
                || conversation.contract?.title
                || conversation.project?.title
                || "Conversation";
              const counterpart = (conversation.participants || []).find(
                (participant) => getEntityId(participant.user) !== user?.id
              );
              const counterpartName = formatName(counterpart?.user);

              return (
                <button
                  className={`w-full rounded-[24px] border p-4 text-left transition ${
                    selectedConversationId === conversation.conversationId
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                  key={conversation.id || conversation._id}
                  onClick={() => setSelectedConversationId(conversation.conversationId)}
                  type="button"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                      {getInitials(counterpartName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-950">{counterpartName}</p>
                      <p className="truncate text-sm text-slate-500">{title}</p>
                      <p className="mt-1 truncate text-sm text-slate-600">
                        {conversation.lastMessageSnapshot?.body || "No messages yet"}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
              Active thread
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{activeTitle}</h2>
          </div>
          <p className="text-sm text-slate-500">
            Project, contract and gig context stay connected in one thread.
          </p>
        </div>

        {selectedConversationId ? (
          <div className="space-y-6">
            <div className="mt-6 space-y-4 rounded-[28px] bg-slate-50 p-5">
              {messagesQuery.isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div className="h-12 animate-pulse rounded-[18px] bg-white" key={index} />
                ))
              ) : messagesQuery.data?.length ? (
                messagesQuery.data.map((message) => (
                  <MessageBubble
                    isOwn={getEntityId(message.sender) === user?.id}
                    key={message.id || message._id}
                    text={message.body}
                  />
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
                  No messages yet. Start the conversation below.
                </div>
              )}
            </div>

            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();

                if (!draft.trim()) {
                  return;
                }

                sendMessageMutation.mutate({
                  conversationId: selectedConversationId,
                  gigId: composeGigId || undefined,
                  recipientIds,
                  body: draft.trim()
                });
              }}
            >
              <textarea
                className="min-h-[150px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-4 text-sm leading-7 text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-300 focus:bg-white"
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write your message to the seller or client..."
                value={draft}
              />
              <div className="flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={sendMessageMutation.isPending || !recipientIds.length}
                  type="submit"
                >
                  {sendMessageMutation.isPending ? "Sending..." : "Send message"}
                </button>
                {!recipientIds.length ? (
                  <span className="self-center text-sm text-slate-500">
                    Recipient is missing for this conversation.
                  </span>
                ) : null}
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-6 rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Select a conversation from the left or open a seller profile to start messaging.
          </div>
        )}
      </section>
    </div>
  );
}
