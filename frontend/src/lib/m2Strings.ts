// src/lib/m2Strings.ts
// Complete Member 2 UI strings dictionary (EN defaults) for easy Member 3 i18n integration.

export const M2_EN_STRINGS: Record<string, string> = {
  "error.header": "ERR 404 // SECTOR CORRUPTED",
  "error.return_home": "[RETURN HOME]",
  "error.return_home_aria": "Return to homepage",
  "error.audio_off": "[♫ 8-BIT AUDIO: OFF]",
  "error.audio_on": "[♫ 8-BIT AUDIO: ON]",
  "error.audio_aria": "Toggle 8-bit chiptune background music and sound effects",
  "error.stage_aria": "Sector recovery parkour game",
  "error.controls_legend": "[W / ↑] JUMP   •   [S / ↓] LEAN DOWN",
  "error.guestbook_aria": "Guestbook of the Lost",
  "error.guestbook_signal": "● LIVE SIGNAL // GUESTBOOK.LOG",
  "error.guestbook_slot_msg": "LIVE SQUARE CHAT PANEL CONNECTS IN PHASE 4",

  "runner.progress_aria": "Sector recovery progress",
  "runner.recovery_prefix": "RECOVERY:",
  "runner.canvas_aria":
    "Vector parkour sector runner canvas. Press W or ArrowUp to jump, S or ArrowDown to lean down.",
  "runner.idle_prompt": "PRESS W / ↑ OR TAP CANVAS TO SPRINT",
  "runner.start_btn": "[START RUN]",
  "runner.impact": "IMPACT DETECTED — PRESS W / ↑ TO RETRY",
  "runner.retry_btn": "[RETRY]",
  "runner.win_prefix": "SECTOR RESTORED — REDIRECTING HOME IN",
  "runner.play_again": "[PLAY AGAIN]",
  "runner.stay": "[STAY]",
  "runner.restored_stay": "SECTOR RESTORED — REDIRECT CANCELLED",
  "runner.autorepair": "[AUTO-REPAIR & GO HOME]",
  "runner.autorepair_aria": "Auto-repair sector and return to homepage",
  "runner.jump_btn": "[ ▲ JUMP ]",
  "runner.jump_aria": "Jump",
  "runner.lean_btn": "[ ▼ LEAN DOWN ]",
  "runner.lean_aria": "Hold to lean down and slide",

  "guestbook.title": "GUESTBOOK.LOG — GUESTBOOK OF THE LOST",
  "guestbook.close": "[CLOSE]",
  "guestbook.close_aria": "Close guestbook log",
  "guestbook.entries_aria": "Guestbook log entries",
  "guestbook.submit": "[SIGN LOG]",
  "guestbook.submit_aria": "Sign the guestbook",
  "guestbook.callsign_label": "CALLSIGN (optional, max 12):",
  "guestbook.callsign_placeholder": "ANON",
  "guestbook.callsign_aria": "Callsign, optional, up to 12 alphanumeric characters",
  "guestbook.message_label": "MESSAGE (max 120 chars):",
  "guestbook.message_aria": "Guestbook message, required, maximum 120 characters",
  "guestbook.placeholder_msg": "Leave a note for those who wander here...",
  "guestbook.cooldown": "COOLDOWN:",
  "guestbook.error_empty": "MESSAGE CANNOT BE EMPTY.",
  "guestbook.esc_hint": "[ESC TO CLOSE]",
};

export function translateM2(key: string): string {
  return M2_EN_STRINGS[key] ?? key;
}
