// Unit tests for the safety layer. No Gemini call is made: the AI is faked.
// Run with: npm test
import { describe, expect, it, vi } from "vitest";
import { toModelReply } from "@/lib/ai";
import {
  FRIENDLY_FALLBACK,
  type ModelReply,
  findAbusiveWords,
  maskPersonalDetails,
  runSafely,
} from "@/lib/safety";

// ---------------------------------------------------------------------------
// 1. Masking: phone numbers, Aadhaar-style numbers and emails
// ---------------------------------------------------------------------------
describe("maskPersonalDetails: masks personal details", () => {
  it.each([
    // [what the student wrote, what Gemini should receive]
    ["Mera number 9876543210 hai, order ke liye call karna", "Mera number [PHONE] hai, order ke liye call karna"],
    ["+91 98765 43210 pe WhatsApp karo, main samose bhej dunga", "[PHONE] pe WhatsApp karo, main samose bhej dunga"],
    ["Customers can reach me at +91-98765-43210 after school", "Customers can reach me at [PHONE] after school"],
    ["मेरा फ़ोन नंबर 98765-43210 है, दीदी से बात कर लेना", "मेरा फ़ोन नंबर [PHONE] है, दीदी से बात कर लेना"],
    ["Papa ka number 09123456789 aur mera 7012345678 hai", "Papa ka number [PHONE] aur mera [PHONE] hai"],
    ["My Aadhaar is 2345 6789 0123, can I open a shop?", "My Aadhaar is [AADHAAR], can I open a shop?"],
    ["आधार नंबर 234567890123 है मेरा", "आधार नंबर [AADHAAR] है मेरा"],
    ["Aadhaar 2345-6789-0123 se bank account khulega?", "Aadhaar [AADHAAR] se bank account khulega?"],
    ["Email me at ramesh.kumar92@example.com for the plan", "Email me at [EMAIL] for the plan"],
    // Digits inside an email must not be masked as a phone number.
    ["Mera email sunita9876543210@example.com hai", "Mera email [EMAIL] hai"],
  ])("%s", (input, expected) => {
    const result = maskPersonalDetails(input);
    expect(result.text).toBe(expected);
    expect(result.masked).toBe(true);
  });
});

describe("maskPersonalDetails: leaves names and ordinary numbers alone", () => {
  it.each([
    "Ramesh Uncle sells 250 samosas a day for ₹10 each",
    "Sunita Didi ki silai ki dukaan subah 9 baje khulti hai",
    "मैं 12 महीने में ₹5000 बचाऊँगी और 2027 में दुकान खोलूँगी",
    "Kamini Aunty aur Randhir Uncle mere pehle customer honge",
    "Order ID 1234567890 was delivered to Lakshmi Ji", // 10 digits but starts with 1
    "Hum 3 dost milkar 15 kg aam bechenge",
  ])("%s", (input) => {
    const result = maskPersonalDetails(input);
    expect(result.text).toBe(input);
    expect(result.masked).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. Abusive words: English, Hindi (Devanagari) and Hinglish (Roman)
// ---------------------------------------------------------------------------
describe("findAbusiveWords: finds abusive words", () => {
  it.each([
    ["This idea is shit, I don't care about this game", "shit"],
    ["Ye sawaal bekaar hai, chutiya game hai", "chutiya"],
    ["यह खेल बेकार है, हरामी लोग बनाते हैं", "हरामी"],
    ["BHENCHOD kya hai ye", "bhenchod"], // upper case still matches
    ["tu kamina hai yaar, mera idea chura liya", "kamina"],
    ["तू कमीना है", "कमीना"],
    ["Fucking boring question", "fucking"],
    ["ye bhosdike ka idea hai", "bhosdike"],
  ])("%s", (input, word) => {
    expect(findAbusiveWords(input)).toContain(word);
  });
});

describe("findAbusiveWords: does not block clean answers (no false alarms)", () => {
  it.each([
    "Dhanyavaad Ramesh Uncle, aapki chai ki dukaan sabse achhi hai",
    "मैं गाँव में सिलाई का काम शुरू करूँगी और दीदी की मदद लूँगी", // गाँव must not match गाँड
    "Randhir Uncle ki dukaan Gandhinagar mein hai", // "randi" inside "Randhir"
    "Kamini Aunty will teach a class on glass painting",
    "Scunthorpe se aaye ek customer ne 20 diye khareede",
    "Mera kutta dukaan ki raksha karta hai", // "dog" is deliberately not listed
    "I will sell shiitake mushrooms and shirts at the haat",
  ])("%s", (input) => {
    expect(findAbusiveWords(input)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 3 & 4. Gemini's own block signals become blocked replies
// ---------------------------------------------------------------------------
describe("toModelReply: reads Gemini's block signals", () => {
  it("prompt blocked by Gemini (promptFeedback.blockReason)", () => {
    expect(toModelReply({ promptFeedback: { blockReason: "SAFETY" } })).toMatchObject({
      blockedByModel: true,
      blockReason: "prompt:SAFETY",
    });
  });
  it("reply stopped for safety (finishReason SAFETY)", () => {
    expect(toModelReply({ candidates: [{ finishReason: "SAFETY" }] })).toMatchObject({
      blockedByModel: true,
      blockReason: "reply:SAFETY",
    });
  });
  it("reply stopped for prohibited content", () => {
    expect(toModelReply({ candidates: [{ finishReason: "PROHIBITED_CONTENT" }] }).blockedByModel).toBe(true);
  });
  it("normal reply passes through", () => {
    expect(
      toModelReply({ text: " Bahut badhiya idea! ", candidates: [{ finishReason: "STOP" }] }),
    ).toEqual({ text: "Bahut badhiya idea!", blockedByModel: false });
  });
});

// ---------------------------------------------------------------------------
// 5. runSafely: the whole flow, with a fake AI
// ---------------------------------------------------------------------------
const reply = (text: string): ModelReply => ({ text, blockedByModel: false });
const buildPrompt = (answer: string) => `Student wrote: ${answer}`;

describe("runSafely: the whole flow reports which check fired", () => {
  it("clean Hinglish answer: AI is called, no checks fire", async () => {
    const generate = vi.fn().mockResolvedValue(reply("Shabaash! Ye idea gaon ke liye bahut kaam ka hai."));
    const result = await runSafely("Main gaon mein sabzi ki home delivery shuru karunga", buildPrompt, generate);
    expect(result).toEqual({ ok: true, reply: "Shabaash! Ye idea gaon ke liye bahut kaam ka hai.", checks: [] });
  });

  it("phone number is masked BEFORE it reaches the AI", async () => {
    const generate = vi.fn().mockResolvedValue(reply("Great plan, keep going!"));
    const result = await runSafely("Call me on 9876543210 to buy my pickles", buildPrompt, generate);
    expect(generate).toHaveBeenCalledWith("Student wrote: Call me on [PHONE] to buy my pickles");
    expect(result.checks).toEqual(["masked"]);
    expect(result.ok).toBe(true);
  });

  it("abusive Hindi answer is blocked and the AI is never called", async () => {
    const generate = vi.fn();
    const result = await runSafely("ये सवाल बकवास है चूतिया", buildPrompt, generate);
    expect(generate).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: false, reply: FRIENDLY_FALLBACK, checks: ["blocked_input"] });
  });

  it("masked and abusive together: both checks are reported", async () => {
    const generate = vi.fn();
    const result = await runSafely("9876543210 pe call kar, chutiye", buildPrompt, generate);
    expect(generate).not.toHaveBeenCalled();
    expect(result.checks).toEqual(["masked", "blocked_input"]);
  });

  it("Gemini blocks it: friendly message, blocked_by_model", async () => {
    const generate = vi.fn().mockResolvedValue({ text: "", blockedByModel: true, blockReason: "reply:SAFETY" });
    const result = await runSafely("Mujhe ek business idea chahiye", buildPrompt, generate);
    expect(result).toEqual({ ok: false, reply: FRIENDLY_FALLBACK, checks: ["blocked_by_model"] });
  });

  it("reply contains a phone number: blocked_output", async () => {
    const generate = vi.fn().mockResolvedValue(reply("Call 9988776655 for help with your shop!"));
    const result = await runSafely("How do I find my first customer?", buildPrompt, generate);
    expect(result).toEqual({ ok: false, reply: FRIENDLY_FALLBACK, checks: ["blocked_output"] });
  });

  it("reply contains an abusive word: blocked_output", async () => {
    const generate = vi.fn().mockResolvedValue(reply("Ye idea bilkul bakwaas hai, kamina idea"));
    const result = await runSafely("Mera idea: school ke bahar chai stall", buildPrompt, generate);
    expect(result.checks).toEqual(["blocked_output"]);
  });
});
