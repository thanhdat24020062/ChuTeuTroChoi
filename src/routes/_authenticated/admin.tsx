import { createFileRoute, Link } from "@tanstack/react-router";
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORY_IDS,
  CATEGORY_LABELS,
  categoryLabel,
  isCategoryId,
  type CategoryId,
} from "@/lib/riddle-categories";
import {
  ADMIN_PAGE_SIZE,
  adminDeleteRiddle,
  adminListRiddles,
  adminSaveRiddle,
  getMyAccess,
  type Riddle,
} from "@/lib/riddles.functions";

const accessQueryOptions = queryOptions({
  queryKey: ["my-access", "admin-page"],
  queryFn: () => getMyAccess(),
});

type AdminSearch = { q?: string; cat?: string; page?: number };

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Biên tập câu đố — Chú Tễu AI" },
      { name: "description", content: "Trang dành cho thầy cô phụ trách: thêm, sửa, xóa câu đố." },
      { property: "og:title", content: "Biên tập câu đố — Chú Tễu AI" },
      { property: "og:description", content: "Trang dành cho thầy cô phụ trách biên tập câu đố." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): AdminSearch => {
    const result: AdminSearch = {};
    const q = search["q"];
    const cat = search["cat"];
    const page = Number(search["page"]);
    if (typeof q === "string" && q) result.q = q.slice(0, 100);
    if (typeof cat === "string" && isCategoryId(cat)) result.cat = cat;
    if (Number.isInteger(page) && page > 1) result.page = page;
    return result;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(accessQueryOptions),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-lg">Trang biên tập chưa tải được. Thầy cô thử mở lại nhé.</p>
      <Link to="/" className="mt-4 inline-block text-primary underline">
        Về trang chủ
      </Link>
    </div>
  ),
  notFoundComponent: () => <p className="p-8 text-center">Không tìm thấy trang.</p>,
  component: AdminPage,
});

type Draft = { id?: string; question: string; answer: string; category: CategoryId };

function AdminPage() {
  const { data: access } = useSuspenseQuery(accessQueryOptions);

  if (!access.isTeacher) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <h1 className="brand-wordmark text-4xl">Chưa có quyền biên tập</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Tài khoản <strong className="text-foreground">{access.email}</strong> chưa được cấp quyền
          thầy cô phụ trách. Hãy gửi email này cho người quản lý ứng dụng để được cấp quyền.
        </p>
        <Link to="/" className="mt-6 inline-block font-semibold text-primary underline">
          Về trang chủ
        </Link>
      </main>
    );
  }

  return <Editor />;
}

function Editor() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const q = search.q ?? "";
  const cat = search.cat ?? "";
  const page = search.page ?? 1;

  const [text, setText] = useState(q);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<Riddle | null>(null);

  const listFn = useServerFn(adminListRiddles);
  const saveFn = useServerFn(adminSaveRiddle);
  const deleteFn = useServerFn(adminDeleteRiddle);

  const list = useQuery({
    queryKey: ["admin-riddles", q, cat, page],
    queryFn: () => listFn({ data: { q, category: cat, page } }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-riddles"] });
    void queryClient.invalidateQueries({ queryKey: ["riddles"] });
  };

  const save = useMutation({
    mutationFn: (value: Draft) => saveFn({ data: value }),
    onSuccess: () => {
      toast.success("Đã lưu câu đố.");
      setDraft(null);
      refresh();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Chưa lưu được."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Đã xóa câu đố.");
      setToDelete(null);
      refresh();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Chưa xóa được."),
  });

  const go = (next: AdminSearch) => void navigate({ to: ".", search: next });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: AdminSearch = {};
    if (text.trim()) next.q = text.trim();
    if (cat) next.cat = cat;
    go(next);
  };

  const pickCategory = (value: string) => {
    const next: AdminSearch = {};
    if (q) next.q = q;
    if (value !== "all") next.cat = value;
    go(next);
  };

  const goPage = (value: number) => {
    const next: AdminSearch = {};
    if (q) next.q = q;
    if (cat) next.cat = cat;
    if (value > 1) next.page = value;
    go(next);
  };

  const submitDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    if (draft.question.trim().length < 5 || !draft.answer.trim()) {
      toast.error("Hãy nhập đủ câu đố và đáp án.");
      return;
    }
    save.mutate(draft);
  };

  const total = list.data?.total ?? 0;
  const rows = list.data?.rows ?? [];
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Trang chủ
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="brand-wordmark text-4xl md:text-5xl">Biên tập câu đố</h1>
          <p className="mt-1 text-sm text-muted-foreground" data-testid="riddle-total">
            {list.isPending ? "Đang tải…" : `${total} câu đố`}
          </p>
        </div>
        <Button
          size="lg"
          className="rounded-xl"
          onClick={() =>
            setDraft({
              question: "",
              answer: "",
              category: cat && isCategoryId(cat) ? cat : "con-vat",
            })
          }
        >
          <Plus /> Thêm câu đố
        </Button>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_16rem]">
        <form onSubmit={submitSearch} className="flex gap-2">
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Tìm theo câu đố hoặc đáp án"
            aria-label="Tìm câu đố"
            className="h-11 rounded-xl"
          />
          <Button type="submit" variant="outline" className="h-11 rounded-xl">
            <Search /> Tìm
          </Button>
        </form>
        <Select value={cat || "all"} onValueChange={pickCategory}>
          <SelectTrigger className="h-11 w-full rounded-xl" aria-label="Lọc theo chủ đề">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả chủ đề</SelectItem>
            {CATEGORY_IDS.map((id) => (
              <SelectItem key={id} value={id}>
                {CATEGORY_LABELS[id]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.isError ? (
        <p className="mt-8 text-destructive">Chưa tải được danh sách. Thầy cô thử lại nhé.</p>
      ) : null}

      <ul className="mt-6 space-y-3">
        {rows.map((riddle) => (
          <li
            key={riddle.id}
            className="grid gap-3 rounded-2xl border border-hairline bg-card p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-5"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                {categoryLabel(riddle.category)}
              </p>
              <p className="mt-1 text-base leading-relaxed whitespace-pre-line">
                {riddle.question}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Đáp án: <span className="font-semibold text-foreground">{riddle.answer}</span>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() =>
                  setDraft({
                    id: riddle.id,
                    question: riddle.question,
                    answer: riddle.answer,
                    category: isCategoryId(riddle.category) ? riddle.category : "chu-nghia",
                  })
                }
              >
                <Pencil /> Sửa
              </Button>
              <Button
                variant="outline"
                className="rounded-xl text-destructive hover:text-destructive"
                onClick={() => setToDelete(riddle)}
              >
                <Trash2 /> Xóa
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {!list.isPending && rows.length === 0 ? (
        <p className="mt-8 text-muted-foreground">Không có câu đố nào khớp.</p>
      ) : null}

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          className="rounded-xl"
          disabled={page <= 1}
          onClick={() => goPage(page - 1)}
        >
          Trang trước
        </Button>
        <p className="text-sm text-muted-foreground">
          Trang {page} / {pages}
        </p>
        <Button
          variant="outline"
          className="rounded-xl"
          disabled={page >= pages}
          onClick={() => goPage(page + 1)}
        >
          Trang sau
        </Button>
      </div>

      <Dialog open={draft !== null} onOpenChange={(open) => (open ? undefined : setDraft(null))}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Sửa câu đố" : "Thêm câu đố"}</DialogTitle>
            <DialogDescription>
              Chỉ dùng câu đố phù hợp với học sinh dưới 16 tuổi.
            </DialogDescription>
          </DialogHeader>
          {draft ? (
            <form onSubmit={submitDraft} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="riddle-question">Câu đố</Label>
                <Textarea
                  id="riddle-question"
                  rows={4}
                  value={draft.question}
                  onChange={(event) => setDraft({ ...draft, question: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="riddle-answer">Đáp án</Label>
                <Input
                  id="riddle-answer"
                  value={draft.answer}
                  onChange={(event) => setDraft({ ...draft, answer: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="riddle-category">Chủ đề</Label>
                <Select
                  value={draft.category}
                  onValueChange={(value) =>
                    setDraft({ ...draft, category: isCategoryId(value) ? value : draft.category })
                  }
                >
                  <SelectTrigger id="riddle-category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_IDS.map((id) => (
                      <SelectItem key={id} value={id}>
                        {CATEGORY_LABELS[id]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Hủy
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending ? "Đang lưu…" : "Lưu câu đố"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={toDelete !== null}
        onOpenChange={(open) => (open ? undefined : setToDelete(null))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa câu đố này?</AlertDialogTitle>
            <AlertDialogDescription>{toDelete?.question}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Giữ lại</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (toDelete) remove.mutate(toDelete.id);
              }}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
