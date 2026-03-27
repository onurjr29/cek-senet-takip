import { requireSupabase, requireUser } from "@/services/base-service";
import { activityLogService } from "@/services/activity-log-service";

export const companyService = {
  async list(search?: string) {
    const supabase = await requireSupabase();
    let query = supabase.from("companies").select("*").order("name");

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: string) {
    const supabase = await requireSupabase();
    const { data, error } = await supabase.from("companies").select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },

  async upsert(input: { id?: string; name: string; officialAccount?: string }) {
    const [supabase, user] = await Promise.all([requireSupabase(), requireUser()]);

    if (input.id) {
      const { data, error } = await supabase
        .from("companies")
        .update({ name: input.name, official_account: input.officialAccount || null })
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw error;

      await activityLogService.create({
        action_type: "update",
        entity_type: "company",
        entity_id: data.id,
        description: `${data.name} firması güncellendi.`,
      });

      return data;
    }

    const { data, error } = await supabase
      .from("companies")
      .insert({
        user_id: user.id,
        name: input.name,
        official_account: input.officialAccount || null,
      })
      .select()
      .single();

    if (error) throw error;

    await activityLogService.create({
      action_type: "create",
      entity_type: "company",
      entity_id: data.id,
      description: `${data.name} firması eklendi.`,
    });

    return data;
  },
};
