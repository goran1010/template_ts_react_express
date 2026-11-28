import { use, useState } from "react";
import { RootContext } from "../../contextData/RootContext";
import { apiMutation } from "../../utils/apiMutation";
import { NOTE_CONTENT_MAX_LENGTH, NOTE_TITLE_MAX_LENGTH } from "@my-app/shared";
import { noteResponseSchema } from "../../schemas/note";
import { Button } from "../sharedComponents/Button";
import { Input } from "../sharedComponents/Input";
import { Label } from "../sharedComponents/Label";

import type { SubmitEvent } from "react";
import type { Note } from "../../schemas/note";

function NoteForm({ onCreated }: { onCreated: (note: Note) => void }) {
  const { addNotification, t } = use(RootContext);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = await apiMutation(
      {
        path: "/api/notes",
        method: "POST",
        body: { title, content },
        responseSchema: noteResponseSchema,
        successMessageKey: "notes.messages.createSuccess",
        errorMessageKey: "notes.messages.createError",
        logLabel: "create note",
      },
      { addNotification, setLoading, t },
    );
    if (!result) return;

    onCreated(result.data);
    setTitle("");
    setContent("");
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col gap-3 p-4 bg-(--surface-2) border border-(--border-color) rounded-2xl shadow-(--card-shadow) backdrop-blur-sm"
    >
      <div>
        <Label htmlFor="note-title" required>
          {t("notes.title")}
        </Label>
        <Input
          id="note-title"
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
          }}
          maxLength={NOTE_TITLE_MAX_LENGTH}
          required
        />
      </div>
      <div>
        <Label htmlFor="note-content">{t("notes.content")}</Label>
        <Input
          id="note-content"
          name="content"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
          }}
          maxLength={NOTE_CONTENT_MAX_LENGTH}
        />
      </div>
      <Button type="submit" variant="success" loading={loading}>
        {t("notes.add")}
      </Button>
    </form>
  );
}

export { NoteForm };
