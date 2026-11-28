import { use, useState } from "react";
import { RootContext } from "../../contextData/RootContext";
import { apiMutation } from "../../utils/apiMutation";
import { actionSuccessResponseSchema } from "../../schemas/api";
import { Button } from "../sharedComponents/Button";

import type { Note } from "../../schemas/note";

interface NoteItemProps {
  note: Note;
  onDeleted: (id: number) => void;
}

function NoteItem({ note, onDeleted }: NoteItemProps) {
  const { addNotification, t } = use(RootContext);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const result = await apiMutation(
      {
        path: `/api/notes/${note.id.toString()}`,
        method: "DELETE",
        responseSchema: actionSuccessResponseSchema,
        successMessageKey: "notes.messages.deleteSuccess",
        errorMessageKey: "notes.messages.deleteError",
        logLabel: "delete note",
      },
      { addNotification, setLoading, t },
    );
    if (!result) return;

    onDeleted(note.id);
  }

  return (
    <li className="flex justify-between items-start gap-3 p-4 bg-(--surface-2) border border-(--border-color) rounded-2xl shadow-(--card-shadow-soft) backdrop-blur-sm">
      <div className="min-w-0">
        <h2 className="font-semibold break-words">{note.title}</h2>
        {note.content && (
          <p className="text-(--text-secondary) break-words">{note.content}</p>
        )}
      </div>
      <Button
        variant="danger"
        onClick={() => void handleDelete()}
        loading={loading}
        aria-label={`${t("notes.deleteAria")} ${note.title}`}
      >
        {t("notes.delete")}
      </Button>
    </li>
  );
}

export { NoteItem };
