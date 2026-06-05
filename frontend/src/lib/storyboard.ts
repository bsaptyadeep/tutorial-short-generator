import type { EditorLanguageId } from "@/lib/editor/constants";
import {
  generateMockStoryboard,
  type CodeLanguageId,
  type Scene,
} from "@tutorial-generator/shared";

export function buildStoryboardFromEditor(
  code: string,
  language: EditorLanguageId,
): Scene[] {
  return generateMockStoryboard({
    code,
    language: language as CodeLanguageId,
  });
}
