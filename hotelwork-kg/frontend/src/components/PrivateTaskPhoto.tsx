import { useEffect, useState } from "react";
import { fetchBlobUrl } from "@/lib/api";

/** Task photos are private: they are loaded with the auth header and shown from a blob URL. */
export function PrivateTaskPhoto({ taskId, className }: { taskId: number; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let revoked: string | null = null;
    fetchBlobUrl(`/tasks/${taskId}/photo`).then((u) => { revoked = u; setUrl(u); }).catch(() => setUrl(null));
    return () => { if (revoked) URL.revokeObjectURL(revoked); };
  }, [taskId]);
  if (!url) return null;
  return <img src={url} alt="" className={className ?? "h-32 w-full rounded-md object-cover"} />;
}
