// Abusive-word list used by lib/safety.ts. PLEASE REVIEW.
//
// How matching works (see lib/safety.ts):
// - Text is lower-cased and Unicode-normalised (NFC) before matching, so write
//   every entry in lower case. Devanagari has no case; it is matched as written.
// - Only WHOLE words match: "ass" would not match "class". So list each form a
//   word takes (plurals, -e / -i / -iya endings) as its own entry.
// - Multi-word entries are allowed; spaces in them match any run of spaces.
//
// Deliberately LEFT OUT, because they are also everyday or story words and
// would block innocent answers (add them only if you accept that risk):
//   kutta / कुत्ता (dog), ullu / उल्लू (owl), gadha / गधा (donkey),
//   saala / साला (also "brother-in-law"), pagal / पागल (crazy),
//   bc / mc (also initials, "MC" = master of ceremonies), dick (a name),
//   damn, hell, crap, stupid, idiot (mild; fine in a story about mistakes),
//   lode / laude (English "mother lode", Latin "cum laude"),
//   kamini (a common girl's name, Kamini / कामिनी; the insult कमीनी stays).

/** English abusive words. */
export const ENGLISH_WORDS: readonly string[] = [
  "fuck", "fucks", "fucked", "fucker", "fuckers", "fucking", "motherfucker",
  "shit", "shitty", "bullshit",
  "bitch", "bitches",
  "bastard", "bastards",
  "asshole", "assholes",
  "cunt",
  "slut", "whore",
  "retard", "retarded",
];

/** Hindi abusive words in Devanagari script. */
export const HINDI_DEVANAGARI_WORDS: readonly string[] = [
  "मादरचोद", "मादरचोत",
  "बहनचोद", "बहनचोत", "भेनचोद", "भैनचोद",
  "चूतिया", "चूतिये", "चुतिया", "चुतिये",
  "भोसड़ी", "भोसडी", "भोसड़ीके", "भोसड़ी के", "भोसड़ीवाले",
  "गांडू", "गाण्डू", "गांड", "गाँड",
  "हरामी", "हरामज़ादा", "हरामजादा", "हरामज़ादे", "हरामजादे", "हरामखोर",
  "कमीना", "कमीने", "कमीनी",
  "रंडी", "रण्डी",
  "लौड़ा", "लौडा", "लौड़े", "लवड़े", "लंड",
  "चोदू",
];

/** Hinglish: Hindi abusive words written in Roman (English) letters. */
export const HINGLISH_ROMAN_WORDS: readonly string[] = [
  "madarchod", "maderchod", "madarchot", "maderchodd",
  "behenchod", "bhenchod", "benchod", "behnchod", "bhainchod", "bhenchodd",
  "chutiya", "chutiye", "chutiyaa", "chootiya", "chootiye",
  "bhosdi", "bhosdike", "bhosadi", "bhosdiwale", "bhosadike",
  "gandu", "gaandu", "gaand",
  "harami", "haraami", "haramzada", "haramzaade", "haramzade", "haramkhor",
  "kamina", "kameena", "kamine", "kameene",
  "randi", "randii",
  "lauda", "lavda", "lavde", "lund",
  "chodu",
];

/** Every entry, all three lists together. */
export const ABUSIVE_WORDS: readonly string[] = [
  ...ENGLISH_WORDS,
  ...HINDI_DEVANAGARI_WORDS,
  ...HINGLISH_ROMAN_WORDS,
];
