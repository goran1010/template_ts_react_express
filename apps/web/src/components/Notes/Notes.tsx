import { use, useState } from "react";
import { RootContext } from "../../contextData/RootContext";
import { useFetchList } from "../../customHooks/useFetchList";
import { notesResponseSchema } from "../../schemas/note";
import { PageMeta } from "../PageMeta";
import { Spinner } from "../sharedComponents/Spinner";
import { NoteForm } from "./NoteForm";
import { NoteItem } from "./NoteItem";

import type { Note } from "../../schemas/note";

function Notes() {
  const { t } = use(RootContext);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useFetchList({
    path: "/api/notes",
    responseSchema: notesResponseSchema,
    errorMessageKey: "notes.messages.fetchError",
    logLabel: "fetch notes",
    setLoading,
  });

  function handleCreated(note: Note) {
    setNotes((prev) => [note, ...prev]);
  }

  function handleDeleted(id: number) {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }

  return (
    <section className="w-full max-w-2xl flex flex-col gap-4">
      <PageMeta
        title={t("meta.notes.title")}
        description={t("meta.notes.description")}
        path="/notes"
      />
      <h1 className="text-3xl font-bold text-center">{t("notes.heading")}</h1>

      <NoteForm onCreated={handleCreated} />

      {loading && <Spinner />}

      {!loading && notes.length === 0 && (
        <p className="text-center text-(--text-secondary)">
          {t("notes.empty")}
        </p>
      )}

      {!loading && notes.length > 0 && (
        <ul aria-label={t("notes.heading")} className="flex flex-col gap-2">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} onDeleted={handleDeleted} />
          ))}
        </ul>
      )}
    </section>
  );
}

export { Notes };
