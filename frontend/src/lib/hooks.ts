import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Employee } from "@/lib/types";

/** GET a list/resource from the API and cache it under `key`. */
export function useApi<T>(key: unknown[], path: string, enabled = true) {
  return useQuery<T>({ queryKey: key, queryFn: () => api<T>(path), enabled });
}

/** Returns `run(fn, successMessage?)`: executes a mutation, refreshes `invalidate` queries and shows errors as toasts. */
export function useRun(...invalidate: string[]) {
  const qc = useQueryClient();
  const mutation = useMutation({ mutationFn: (fn: () => Promise<unknown>) => fn() });
  return async function run<T = unknown>(fn: () => Promise<T>, successMessage?: string): Promise<T | undefined> {
    try {
      const result = (await mutation.mutateAsync(fn)) as T;
      await Promise.all(invalidate.map((k) => qc.invalidateQueries({ queryKey: [k] })));
      if (successMessage) toast.success(successMessage);
      return result;
    } catch (error) {
      toast.error((error as Error).message || "Error");
      return undefined;
    }
  };
}

export function useEmployees() {
  const q = useApi<Employee[]>(["employees"], "/employees");
  const list = q.data ?? [];
  const byId = new Map(list.map((e) => [e.id, e]));
  const name = (id?: number | null) => {
    const e = id ? byId.get(id) : undefined;
    return e ? `${e.firstName} ${e.lastName}` : "—";
  };
  return { ...q, list, byId, name };
}
