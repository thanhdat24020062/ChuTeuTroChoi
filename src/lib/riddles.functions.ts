import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { CATEGORY_IDS } from "./riddle-categories";
import { createPublicSupabase } from "./riddles.server";

export type Riddle = {
  id: string;
  question: string;
  answer: string;
  category: string;
};

export const ADMIN_PAGE_SIZE = 25;

async function isTeacher(supabase: SupabaseClient<Database>, userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) {
    throw new Error(error.message);
  }
  return data === true;
}

async function requireTeacher(supabase: SupabaseClient<Database>, userId: string) {
  if (!(await isTeacher(supabase, userId))) {
    throw new Error("Chỉ thầy cô phụ trách mới được biên tập câu đố.");
  }
}

/** Public: every riddle, for the riddle game. */
export const getAllRiddles = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabase();
  const all: Riddle[] = [];
  const pageSize = 500;

  for (;;) {
    const { data, error } = await supabase
      .from("riddles")
      .select("id, question, answer, category")
      .order("id", { ascending: true })
      .range(all.length, all.length + pageSize - 1);

    if (error) {
      throw new Error(error.message);
    }
    const rows = data ?? [];
    for (const row of rows) {
      all.push({ id: row.id, question: row.question, answer: row.answer, category: row.category });
    }
    if (rows.length === 0 || all.length >= 5000) {
      break;
    }
  }

  return all;
});

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : "";
    return { isTeacher: await isTeacher(context.supabase, context.userId), email };
  });

const listInput = z.object({
  q: z.string().max(100).default(""),
  category: z.string().max(40).default(""),
  page: z.number().int().min(1).max(10000).default(1),
});

export const adminListRiddles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => listInput.parse(data))
  .handler(async ({ data, context }) => {
    await requireTeacher(context.supabase, context.userId);

    const from = (data.page - 1) * ADMIN_PAGE_SIZE;
    let query = context.supabase
      .from("riddles")
      .select("id, question, answer, category", { count: "exact" })
      .order("updated_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + ADMIN_PAGE_SIZE - 1);

    if (data.category) {
      query = query.eq("category", data.category);
    }
    const safe = data.q.replace(/[%_,()\\"*]/g, " ").trim();
    if (safe) {
      query = query.or(`question.ilike.%${safe}%,answer.ilike.%${safe}%`);
    }

    const { data: rows, error, count } = await query;
    if (error) {
      throw new Error(error.message);
    }

    return {
      total: count ?? 0,
      rows: (rows ?? []).map((row) => ({
        id: row.id,
        question: row.question,
        answer: row.answer,
        category: row.category,
      })),
    };
  });

const saveInput = z.object({
  id: z.string().uuid().optional(),
  question: z.string().trim().min(5, "Câu đố quá ngắn.").max(600),
  answer: z.string().trim().min(1, "Hãy nhập đáp án.").max(200),
  category: z.enum(CATEGORY_IDS),
});

export const adminSaveRiddle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => saveInput.parse(data))
  .handler(async ({ data, context }) => {
    await requireTeacher(context.supabase, context.userId);

    const values = { question: data.question, answer: data.answer, category: data.category };

    if (data.id) {
      const { error } = await context.supabase
        .from("riddles")
        .update({ ...values, updated_at: new Date().toISOString() })
        .eq("id", data.id);
      if (error) {
        throw new Error(error.message);
      }
      return { id: data.id };
    }

    const { data: row, error } = await context.supabase
      .from("riddles")
      .insert(values)
      .select("id")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return { id: row.id };
  });

export const adminDeleteRiddle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await requireTeacher(context.supabase, context.userId);
    const { error } = await context.supabase.from("riddles").delete().eq("id", data.id);
    if (error) {
      throw new Error(error.message);
    }
    return { ok: true };
  });
