"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { sendMessage } from "@/features/requests/actions";

function SendButton({ label }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {label}
    </button>
  );
}

export default function MessageForm({ requestId, placeholder, sendLabel }) {
  const formRef = useRef(null);

  async function action(formData) {
    const result = await sendMessage(formData);
    if (result?.ok) formRef.current?.reset();
  }

  return (
    <form ref={formRef} action={action} className="chat-form">
      <input type="hidden" name="requestId" value={requestId} />
      <textarea
        name="body"
        rows={2}
        maxLength={2000}
        required
        dir="auto"
        placeholder={placeholder}
      />
      <SendButton label={sendLabel} />
    </form>
  );
}