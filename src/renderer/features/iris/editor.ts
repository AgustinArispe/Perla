import { createContext, useContext, useImperativeHandle, type RefObject } from 'react';
import type { IrisHistory } from '../../../shared/iris';

export type IrisOption = { label: string; message?: string; prefill?: string };
export class IrisChoice extends Error {
  constructor(
    message: string,
    readonly choices: IrisOption[],
    readonly prompt = message,
  ) {
    super(message);
  }
}

export type EditorAction = () => Promise<{ id: string; message: string }>;
export type EditorEdit = (
  text: string,
  history?: IrisHistory,
  onModel?: (model: string) => void,
) => Promise<string>;
type EditorTools = {
  edit: RefObject<EditorEdit | null>;
  save: RefObject<EditorAction | null>;
  pending: RefObject<((clear?: boolean) => boolean) | null>;
  saved: (message: string, id: string) => void;
};
export const IrisEditor = createContext<EditorTools | null>(null);

export function useIrisEdit(edit: EditorEdit, enabled: boolean) {
  const tools = useContext(IrisEditor);
  useImperativeHandle(enabled ? tools?.edit : null, () => edit);
  return !!tools;
}

export function useIrisPending(pending: (clear?: boolean) => boolean) {
  const tools = useContext(IrisEditor);
  useImperativeHandle(tools?.pending, () => pending);
}

export function useIrisSave(save: EditorAction, enabled: boolean) {
  const tools = useContext(IrisEditor);
  useImperativeHandle(enabled ? tools?.save : null, () => save);
  return tools;
}
