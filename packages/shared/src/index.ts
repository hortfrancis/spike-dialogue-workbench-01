export type DialogueLineRow = {
  id: string;
  text: string;
  voice: string;
  status: "idle" | "generating" | "success" | "error";
  generatedFile?: {
    filename: string;
    relativePath: string;
  };
  errorMessage?: string;
};
