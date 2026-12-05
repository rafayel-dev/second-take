import { useState } from "react";
import {
  useClient,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";
import { apiVersion } from "../env";

/**
 * Wraps the built-in Sanity Publish action on `movie` documents so enabling
 * `editorPick` automatically clears `editorPick` on all other movie documents.
 */
export function createExclusiveEditorPickPublishAction(
  originalPublishAction: DocumentActionComponent
): DocumentActionComponent {
  function ExclusiveEditorPickPublishAction(props: DocumentActionProps) {
    const originalResult = originalPublishAction(props);
    const client = useClient({ apiVersion });
    const [isUpdatingPicks, setIsUpdatingPicks] = useState(false);

    if (!originalResult) {
      return null;
    }

    const activeDoc = (props.draft ?? props.published) as
      | { editorPick?: boolean }
      | null
      | undefined;
    const isSettingEditorPick = Boolean(activeDoc?.editorPick);

    return {
      ...originalResult,
      disabled: Boolean(originalResult.disabled) || isUpdatingPicks,
      label: isUpdatingPicks
        ? "Updating Editor's Pick..."
        : originalResult.label,
      onHandle: async () => {
        if (!isSettingEditorPick) {
          originalResult.onHandle?.();
          return;
        }

        setIsUpdatingPicks(true);
        try {
          const publishedId = props.id.replace(/^drafts\./, "");
          const draftId = `drafts.${publishedId}`;
          const rawClient = client.withConfig({ perspective: "raw" });
          const otherIds = await rawClient.fetch<string[]>(
            `*[_type == "movie" && editorPick == true && !(_id in [$publishedId, $draftId])]._id`,
            { publishedId, draftId }
          );

          if (otherIds.length > 0) {
            const tx = rawClient.transaction();
            for (const otherId of otherIds) {
              tx.patch(otherId, { set: { editorPick: false } });
            }
            await tx.commit();
          }
        } catch (error) {
          console.error(
            "Failed to clear previous Editor's Pick movies before publish:",
            error
          );
        } finally {
          setIsUpdatingPicks(false);
        }

        originalResult.onHandle?.();
      },
    };
  }

  ExclusiveEditorPickPublishAction.action = originalPublishAction.action;
  ExclusiveEditorPickPublishAction.displayName =
    originalPublishAction.displayName;

  return ExclusiveEditorPickPublishAction;
}
