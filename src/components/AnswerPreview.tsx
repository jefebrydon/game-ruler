import Image from "next/image";
import { GameCover } from "@/components/GameCover";

type AnswerPreviewProps = {
  coverUrl: string | null;
};

/** Static example: a question, its answer and the rulebook line behind it. */
export function AnswerPreview({
  coverUrl,
}: AnswerPreviewProps): React.ReactElement {
  return (
    <figure
      aria-label="Example answer from the Ticket to Ride rulebook"
      className="relative mt-8 overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(41,37,36,0.08),0_8px_24px_rgba(20,32,40,0.16)]"
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <GameCover src={coverUrl} sizes="44px" className="size-11 rounded-lg" />
        <div className="min-w-0">
          <p className="text-sm leading-5 text-stone-600">
            Can 3 players use both double routes?
          </p>
          <p className="leading-6 font-semibold text-pretty">
            No, once one is claimed the other closes.
          </p>
        </div>
      </div>
      <figcaption className="flex items-center gap-3 border-t border-stone-200 bg-[#FDFBF7] px-4 py-3">
        <span className="flex w-11 shrink-0 justify-center">
          <Image src="/passage-arrow.svg" alt="" width={32} height={28} />
        </span>
        <q className="min-w-0 font-heading text-[17px] leading-6 text-balance">
          only one of the{" "}
          <span className="whitespace-nowrap">Double-Routes</span> can be used
        </q>
        <span className="ml-auto shrink-0 text-sm text-stone-600">Page 3</span>
      </figcaption>
    </figure>
  );
}
