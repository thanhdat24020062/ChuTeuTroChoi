import { Link } from "@tanstack/react-router";
import { BookHeart, Heart, History, Medal } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "./ui/dialog";
import { MedalArt } from "./folk-art";
import { badges, useJournal } from "@/lib/play-journal";

export function Playbook() {
  const journal = useJournal();
  const awards = badges(journal);
  const unlocked = awards.filter((b) => b.count >= b.goal).length;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="festival-btn bg-card">
          <BookHeart size={20} className="text-jade" /> Sổ tay của em
          {unlocked > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-nghe px-2 text-xs">
              <Medal size={14} />
              {unlocked}
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="paper-card max-h-[92dvh] w-[94vw] max-w-2xl overflow-y-auto p-5 md:p-7">
        <div className="text-center">
          <DialogTitle className="brand-wordmark text-3xl text-primary md:text-4xl">
            Sổ tay của em
          </DialogTitle>
          <DialogDescription className="mt-1">
            Đã mở {unlocked}/{awards.length} huy hiệu · Lưu trên trình duyệt này
          </DialogDescription>
          <div className="mx-auto mt-3 h-3 max-w-72 overflow-hidden rounded-full border border-ink bg-ink/10">
            <div
              className="h-full bg-jade"
              style={{ width: (100 * unlocked) / awards.length + "%" }}
            />
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {awards.map(({ name, count, goal, task }, i) => (
            <li
              key={name}
              style={{ animationDelay: i * 55 + "ms" }}
              className={
                "animate-rise rounded-2xl border-2 px-2 py-3 text-center " +
                (count >= goal ? "border-ink bg-nghe/25" : "border-dashed border-ink/30 bg-card")
              }
            >
              <MedalArt index={i} earned={count >= goal} />
              <h3 className="brand-wordmark text-lg leading-tight">{name}</h3>
              <p className="mt-1 text-xs leading-relaxed">{task}</p>
              <strong
                className={
                  "mt-1 inline-block text-xs " +
                  (count >= goal ? "text-jade" : "text-muted-foreground")
                }
              >
                {count >= goal ? "Đã đạt" : count + " / " + goal}
              </strong>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-3">
          <Link className="festival-btn bg-card" to="/kho-tro-choi" search={{ muc: "yeu-thich" }}>
            <Heart className="text-primary" size={16} />
            Yêu thích ({journal.favorites.length})
          </Link>
          <Link className="festival-btn bg-nghe" to="/kho-tro-choi" search={{ muc: "gan-day" }}>
            <History size={16} />
            Gần đây
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
