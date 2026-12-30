import Image from "next/image";
import { GameCover } from "@/components/GameCover";

type ExampleStripProps = {
  coverUrl: string | null;
};

/** Grey bars standing in for the rest of the rulebook page. */
function TextLines({ widths }: { widths: number[] }): React.ReactElement {
  return (
    <div aria-hidden="true" className="space-y-2.5">
      {widths.map((width, i) => (
        <div
          key={i}
          className="h-1.5 rounded-full bg-stone-200"
          style={{ width: `${width}%` }}
        />
      ))}
    </div>
  );
}

/**
 * Static example: a question and answer beside the game box, with its rulebook
 * pulled out to the marked line.
 */
export function ExampleStrip({
  coverUrl,
}: ExampleStripProps): React.ReactElement {
  return (
    <section
      aria-label="Example answer from the Ticket to Ride rulebook"
      className="overflow-hidden bg-[#E9DFCD]"
    >
      <div className="mx-auto grid max-w-[1200px] gap-5 px-5 pt-7 min-[901px]:grid-cols-[3fr_7fr] min-[901px]:items-center min-[901px]:gap-10 min-[901px]:px-8 min-[901px]:pt-0 min-[1101px]:grid-cols-[4fr_7fr]">
        <div>
          <p className="text-[17px] leading-7 text-balance text-[#44403C]">
            Can 3 players use both double routes?
          </p>
          <p className="mt-1 text-h3 text-balance">
            No, once one is claimed the other closes.
          </p>
        </div>

        <div className="relative h-[204px] min-[601px]:h-[236px]">
          <div className="absolute top-8 right-0 left-4 h-[260px] rotate-[1.5deg] bg-white pt-4 pr-3 pl-[108px] shadow-[0_0_0_1px_rgba(41,37,36,0.06),0_6px_20px_rgba(74,52,19,0.18)] min-[601px]:top-10 min-[601px]:left-14 min-[601px]:pt-6 min-[601px]:pr-6 min-[601px]:pl-[162px] min-[1101px]:pr-8 min-[1101px]:pl-[174px]">
            <div className="mb-2.5 flex justify-end gap-3 min-[601px]:mb-4 min-[601px]:justify-between text-sm text-stone-600">
              <span className="max-[600px]:hidden">Ticket to Ride rulebook</span>
              <span className="shrink-0">Page 3</span>
            </div>
            <TextLines widths={[97]} />
            <div className="relative my-3 min-[601px]:my-5">
              <Image
                src="/passage-arrow.svg"
                alt=""
                width={32}
                height={28}
                loading="eager"
                className="absolute top-0.5 -left-7 h-5 w-auto min-[601px]:top-1"
              />
              <q className="block font-heading leading-6 text-balance min-[601px]:leading-7 min-[1101px]:text-lg">
                only one of the{" "}
                <span className="whitespace-nowrap">Double-Routes</span> can be
                used
              </q>
            </div>
            {/* Runs past the bottom edge, so the page looks like it continues */}
            <TextLines widths={[100, 94, 98, 91, 100, 95, 97]} />
          </div>
          <GameCover
            src={coverUrl}
            sizes="158px"
            loading="eager"
            className="absolute top-10 left-0 size-24 -rotate-3 rounded-[2px] shadow-[1px_1px_0_#B59A6B,2px_2px_0_#A48B64,3px_3px_0_#8E7044,6px_10px_20px_rgba(74,52,19,0.35)] min-[601px]:top-[38px] min-[601px]:left-2 min-[601px]:size-[158px]"
          />
        </div>
      </div>
    </section>
  );
}
