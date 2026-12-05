import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { createExclusiveEditorPickPublishAction } from "./sanity/actions/exclusiveEditorPickPublish";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemas";

export default defineConfig({
  name: "second-take-studio",
  title: "Second Take Editorial Studio",
  basePath: "/studio",
  projectId: projectId || "placeholder-project-id",
  dataset,
  schema: {
    types: schemaTypes,
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Second Take Editorial")
          .items([
            S.documentTypeListItem("editorialPage").title("Editorial Pages"),
            S.divider(),
            S.documentTypeListItem("movie").title("Movies"),
            S.documentTypeListItem("review").title("Reviews"),
            S.documentTypeListItem("author").title("Authors"),
            S.documentTypeListItem("genre").title("Genres"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    actions: (prev, context) => {
      if (context.schemaType !== "movie") {
        return prev;
      }
      return prev.map((action) =>
        action.action === "publish"
          ? createExclusiveEditorPickPublishAction(action)
          : action
      );
    },
  },
});
