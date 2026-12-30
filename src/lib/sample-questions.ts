/** Example questions shown beside each game on the home page, keyed by title. */
const SAMPLE_QUESTIONS: Record<string, string> = {
  "7 wonders": "Can I build a Wonder stage with any card?",
  "7 wonders duel": "When can I take a covered card?",
  "above and below": "When do villagers get to rest?",
  azul: "Where do leftover tiles go?",
  "blood rage": "What happens when a battle is tied?",
  carcassonne: "When do I get my meeple back?",
  catan: "Can I trade on the turn I build?",
  codenames: "Can my clue be a word on the table?",
  dominion: "Do I shuffle before or after I draw?",
  "feed the kraken": "How does a mutiny start?",
  "fractured sky": "How do I score an island?",
  "near and far": "How do I set up a camp?",
  pandemic: "What happens after a second outbreak?",
  photosynthesis: "Can I plant a seed in the shade?",
  "terraforming mars": "Who can claim a milestone?",
  "ticket to ride": "Can 3 players use both double routes?",
  wingspan: "When do I refill the bird feeder?",
};

export function getSampleQuestion(title: string): string | null {
  return SAMPLE_QUESTIONS[title.trim().toLowerCase()] ?? null;
}
