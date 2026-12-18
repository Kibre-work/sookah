"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { adminSendMessage } from "@/features/admin/actions";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      Send reply
    </button>
  );
}

export default function AdminMessageForm({ requestId }) {
  const formRef = useRef(null);

  async function action(formData) {
    const result = await adminSendMessage(formData);
    if (result?.ok) formRef.current?.reset();
  }

  return (
    <form ref={formRef} action={action} className="chat-form">
      <input type="hidden" name="requestId" value={requestId} />
      <textarea
        name="body"
        rows={3}
        maxLength={2000}
        required
        placeholder="Write your reply..."
      />
      <SendButton />
    </form>
  );
}