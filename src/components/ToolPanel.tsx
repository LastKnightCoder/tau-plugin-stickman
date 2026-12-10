import { observePluginValue } from "@tau/plugins/storage-observer";
import { useEffect, useState } from "react";
import { useI18n } from "@tau/plugins";
import {
  IPluginStorage,
  useWhiteboardAPI,
  type WhiteboardToolProps,
} from "@tau/plugins/whiteboard";
import { Button } from "@tau/ui";
import { readStyle, type Style } from "../preferences";
import { messages } from "../i18n";
import PosePicker from "./PosePicker";

export function ToolPanel({ run }: WhiteboardToolProps) {
  const { t } = useI18n(messages);
  const api = useWhiteboardAPI();
  const [style, setStyle] = useState<Style | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const lifetime = new AbortController();
    setError("");
    const observer = observePluginValue(
      { signal: lifetime.signal },
      () => readStyle(api.getService(IPluginStorage)),
      value => {
        setStyle(value);
        setError("");
      },
      { onError: reason => setError(reason instanceof Error ? reason.message : String(reason)) }
    );
    return () => {
      lifetime.abort();
      void observer.dispose();
    };
  }, [api, attempt]);
  return (
    <div className="tau-stickman-panel">
      {error ? (
        <div role="alert">
          {error}
          <Button onClick={() => setAttempt(value => value + 1)}>{t("panel.retry")}</Button>
        </div>
      ) : style ? (
        <PosePicker {...style} onPick={pose => run({ pose })} />
      ) : (
        <p role="status">{t("panel.loading")}</p>
      )}
    </div>
  );
}
