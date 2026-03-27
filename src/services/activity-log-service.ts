import { requireSupabase, requireUser } from "@/services/base-service";
import type { ActivityLogRow } from "@/types/database";

export const activityLogService = {
  async create(input: Omit<ActivityLogRow, "id" | "created_at" | "user_id">) {
    const [supabase, user] = await Promise.all([requireSupabase(), requireUser()]);

    const { error } = await supabase.from("activity_logs").insert({
      ...input,
      user_id: user.id,
    });

    if (error) throw error;
  },

  async listRecent(limit = 8) {
    const supabase = await requireSupabase();
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  },
};
