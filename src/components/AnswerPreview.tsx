import Image from "next/image";
import { GameCover } from "@/components/GameCover";

type AnswerPreviewProps = {
  coverUrl: string | null;
};

const LINES_BEFORE = ["100%", "97%", "72%"];
const LINES_AFTER = ["100%", "95%", "98%", "99%", "54%"];

function TextLines({ widths }: { widths: string[] }): React.ReactElement {
  return (
    <div className="flex flex-col gap-3">
      {widths.map((width) => (
        <div
          key={width}
          style={{ width }}
          className="h-2 rounded-xs bg-[#E4DFD6]"
        />
      ))}
    </div>
  );
}

/** Static example of an answer with its cited line marked in the rulebook. */
export function AnswerPreview({
  coverUrl,
}: AnswerPreviewProps): React.ReactElement {
  return (
    <div
      role="img"
      aria-label="An answer about Ticket to Ride with the cited line marked on page 3 of the rulebook"
      className="h-[420px] w-full max-w-[520px] self-end justify-self-end overflow-hidden rounded-t-2xl bg-white shadow-[0_0_0_1px_rgba(41,37,36,0.08),0_-8px_48px_rgba(20,32,40,0.28)] [clip-path:inset(-80px_-80px_0_-80px)] max-[900px]:justify-self-center min-[901px]:h-[488px]"
    >
      <div className="flex h-16 items-center gap-3 border-b border-stone-200 px-5">
        <GameCover src={coverUrl} sizes="36px" className="size-9 rounded-md" />
        <span className="font-heading text-lg font-medium">Ticket to Ride</span>
        <span className="ml-auto text-sm text-stone-600">Page 3</span>
      </div>
      <div className="border-b border-stone-200 p-5">
        <p className="text-sm leading-5 text-stone-600">
          Can 3 players use both double routes?
        </p>
        <p className="mt-1 leading-6 text-pretty">
          No. With 2 or 3 players, the second side closes once the first is
          claimed.
        </p>
      </div>
      <div className="h-full bg-[#FDFBF7] pt-8 pr-8 pl-18">
        <TextLines widths={LINES_BEFORE} />
        <div className="relative my-6">
          <Image
            src="/passage-arrow.svg"
            alt=""
            width={40}
            height={36}
            className="absolute top-1/2 -left-13 -mt-4.5"
          />
          <p className="max-w-[320px] font-heading text-xl leading-7 text-balance">
            “only one of the{" "}
            <span className="whitespace-nowrap">Double-Routes</span> can be
            used”
          </p>
        </div>
        <TextLines widths={LINES_AFTER} />
      </div>
    </div>
  );
}
