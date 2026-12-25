export type Service = {
  id: string;
  index: string;
  title: string;
  summary: string;
  detail: string;
  prompt: string;
};

export const services: Service[] = [
  {
    id: "ai-marketing",
    index: "01",
    title: "AI Marketing",
    summary: "Systems that listen to a market and answer before the brief is finished.",
    detail:
      "We design marketing systems where models, messages, and measurement share one orbit. The machine does not replace judgment. It shortens the distance between a signal in the market and a decision you can defend.",
    prompt:
      "Design an AI marketing system for a quiet-luxury brand entering a crowded category. Cover audience signals, message architecture, and what to measure in the first 90 days.",
  },
  {
    id: "content",
    index: "02",
    title: "Content Creation",
    summary: "Films, stills, and language crafted as instruments — not filler for a calendar.",
    detail:
      "Content at BLACK ØRBIT is composed, not produced by quota. We shape narratives, frames, and lines that can live in a film, a launch, or a single sentence without losing their centre.",
    prompt:
      "Propose a content system for a ceramic house launching a spring collection. Include three hero pieces, a supporting cadence, and what we should refuse to make.",
  },
  {
    id: "strategy",
    index: "03",
    title: "Marketing Strategy",
    summary: "Where to speak, what to withhold, and when to move.",
    detail:
      "Strategy here is an instrument panel, not a slide cemetery. We decide the category claim, the audience worth earning, the channels that deserve presence, and the ones that would dilute it.",
    prompt:
      "Write a marketing strategy for a night-rail brand that wants cultural gravity without discount language. Include positioning, audience, channels, and a 6-month sequence.",
  },
  {
    id: "social",
    index: "04",
    title: "Social Media Management",
    summary: "Presence without noise. Channels run as a composed signal.",
    detail:
      "Social is treated as a public room, not a duty. We set the voice, the cadence, the replies worth having, and the metrics that describe attention rather than vanity.",
    prompt:
      "Build a social operating system for an independent audio brand. Define voice, weekly cadence, community replies, and the three numbers that actually matter.",
  },
  {
    id: "brand",
    index: "05",
    title: "Brand Development",
    summary: "Identity as architecture. Names and surfaces that hold under scrutiny.",
    detail:
      "We build brands that can survive a closer look: naming, narrative, visual principles, and the rules for how the company speaks when nobody from the studio is in the room.",
    prompt:
      "Develop a brand foundation for a new creative-technology studio. Include name criteria, narrative, visual principles, and a voice that is precise without being cold.",
  },
  {
    id: "growth",
    index: "06",
    title: "Business Growth",
    summary: "Growth designed, not chased. Offers with a clear centre of gravity.",
    detail:
      "Growth work connects the offer, the path to it, and the partnerships that extend reach without renting someone else's personality. We prefer a sharper market to a louder one.",
    prompt:
      "Outline a growth plan for a specialist consultancy moving from referrals to a public practice. Cover offer design, pipeline, and partnerships.",
  },
  {
    id: "competitors",
    index: "07",
    title: "Competitor Analysis",
    summary: "Read the field without imitating it.",
    detail:
      "We map claims, gaps, and weaknesses in the open. The point is not to echo a rival's campaign. It is to see where the category is lying to itself, and to stand somewhere clearer.",
    prompt:
      "Run a competitor reading of three fictional premium agencies. Compare their claims, find the shared cliché, and recommend a position that does not imitate any of them.",
  },
  {
    id: "email",
    index: "08",
    title: "Email Marketing",
    summary: "Correspondence with intent. Written for one person, built to scale.",
    detail:
      "Email is the most intimate channel a brand still owns. We write sequences that feel addressed, not blasted — launches, nurture, and the quiet notes that keep a relationship alive.",
    prompt:
      "Write the architecture of a five-note launch sequence for a limited instrument microphone. Include subject lines and the job of each note. Do not draft hype.",
  },
  {
    id: "presentations",
    index: "09",
    title: "Presentation Design",
    summary: "Rooms, decks, and narratives that make a decision feel inevitable.",
    detail:
      "A presentation is a room you build for one decision. We design the sequence, the language, and the visual pace so the audience arrives at the point without being dragged there.",
    prompt:
      "Structure a 12-minute investor narrative for a marketing-technology studio. Scene by scene, say what the room should feel and what must be decided.",
  },
];

export const principles = [
  {
    index: "01",
    title: "Listen",
    body: "We read a market the way a navigator reads a dark sea. Instruments first. Opinions after the instruments have spoken.",
  },
  {
    index: "02",
    title: "Compose",
    body: "Language, image, and offer are arranged until the brand has a centre of gravity. If it can be said more quietly, it should be.",
  },
  {
    index: "03",
    title: "Keep orbit",
    body: "Launch is a moment. Orbit is the work. Distribution, measurement, and refinement stay in motion after the film ends.",
  },
];

export const method = [
  {
    index: "01",
    title: "Listen",
    body: "Interviews, category noise, and the sentences customers already use. We separate signal from costume.",
  },
  {
    index: "02",
    title: "Compose",
    body: "Positioning, narrative, and the visual rules. One claim, held tightly enough to survive a year.",
  },
  {
    index: "03",
    title: "Transmit",
    body: "The film, the page, the sequence, the room. Each piece is an instrument, not a post.",
  },
  {
    index: "04",
    title: "Remain",
    body: "A command rhythm: what moved, what failed, what to refuse next. The orbit tightens.",
  },
];

export const suggestions = [
  { kicker: "Personal project", text: "Help me turn an early idea into a clear project plan with practical next steps." },
  { kicker: "Generate an email", text: "Write a concise, persuasive email for a business audience. Ask me for any missing details." },
  { kicker: "Summarize", text: "Help me summarize a document or idea into its essential points and actions." },
  { kicker: "Creative brainstorm", text: "Give me original creative directions for a brand campaign. Avoid generic concepts." },
  { kicker: "Learn something new", text: "Teach me a useful marketing concept with a clear explanation and a practical example." },
  { kicker: "Solve a problem", text: "Help me diagnose a business or marketing problem and build a realistic solution." },
];
