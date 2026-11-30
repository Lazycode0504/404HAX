// src/lib/m2Strings.ts
// Complete Member 2 UI strings dictionary (EN defaults).

export const M2_EN_STRINGS: Record<string, string> = {
  // Phase 1: Pitch-black eerie pre-game intro
  "intro.tag": "SYS.BIOS // UNREGISTERED SECTOR DETECTED",
  "intro.message":
    "The requested destination does not exist within the known records. However, an unidentified presence has been detected beneath this entry. The Registry advises against further investigation. Curiosity, as always, remains at your own discretion.",
  "intro.audio_off": "[♫ 8-BIT AUDIO: OFF]",
  "intro.audio_on": "[♫ 8-BIT AUDIO: ON]",
  "intro.audio_aria": "Toggle eerie ambient drone, typing ticks, and 8-bit soundtrack",
  "intro.skip": "[SKIP >>]",
  "intro.skip_aria": "Skip intro sequence and enter Sector 404",
  "intro.proceed": "[INVESTIGATE SECTOR 404]",
  "intro.proceed_aria": "Proceed into Sector 404 recovery game and guestbook",
  "intro.hint_hold": "ANOMALY LOGGED — CALIBRATING TERMINAL...",

  // Phase 2 & 5: Top bar & Workspace
  "error.header_prefix": "ERR 404 // LEVEL",
  "error.header": "ERR 404 // SECTOR CORRUPTED",
  "error.net_online": "[NET: ONLINE]",
  "error.net_offline": "[DISK: OFFLINE MODE]",
  "error.return_home": "[RETURN HOME]",
  "error.return_home_aria": "Return to homepage",
  "error.audio_off": "[♫ 8-BIT AUDIO: OFF]",
  "error.audio_on": "[♫ 8-BIT AUDIO: ON]",
  "error.audio_aria": "Toggle 8-bit chiptune background music and sound effects",
  "error.stage_aria": "Multi-level vector parkour sector recovery game",
  "error.controls_legend": "[W / ↑] JUMP   •   [S / ↓] LEAN DOWN",
  "error.guestbook_aria": "Guestbook of the Lost",

  // Phase 3: Multi-level Vector Parkour Runner
  "runner.progress_aria": "Level recovery progress",
  "runner.recovery_prefix": "RECOVERY:",
  "runner.gate_inbound": "GATE // HOME INBOUND",
  "runner.canvas_aria":
    "Multi-level vector parkour runner canvas. Press W or ArrowUp to jump, S or ArrowDown to lean down.",
  "runner.idle_prompt": "PRESS W / ↑ OR TAP CANVAS TO SPRINT",
  "runner.start_btn": "[START LEVEL]",
  "runner.impact": "SECTOR IMPACT — PRESS W / ↑ TO RETRY",
  "runner.retry_btn": "[RETRY LEVEL]",
  "runner.win_banner_suffix": "CLEARED — SECTOR RESTORED",
  "runner.win_prefix": "REDIRECTING TO HOMEPAGE IN",
  "runner.play_again": "[PLAY AGAIN",
  "runner.stay": "[STAY]",
  "runner.stay_aria": "Stay on this page and cancel automatic redirect",
  "runner.go_home_now": "[RETURN HOME]",
  "runner.restored_stay": "REDIRECT CANCELLED — SAFE TO STAY",
  "runner.autorepair": "[AUTO-REPAIR & GO HOME]",
  "runner.autorepair_aria": "Auto-repair sector and return to homepage",
  "runner.jump_btn": "[ ▲ JUMP ]",
  "runner.jump_aria": "Jump",
  "runner.lean_btn": "[ ▼ LEAN DOWN ]",
  "runner.lean_aria": "Hold to lean down and slide",

  // Phase 4: Side-by-side Square Guestbook
  "guestbook.live_title": "LIVE SIGNAL // GUESTBOOK.LOG",
  "guestbook.count_suffix": "LOGS",
  "guestbook.prompt": "A:\\LOG>",
  "guestbook.send": "[SEND]",
  "guestbook.title": "GUESTBOOK.LOG — GUESTBOOK OF THE LOST",
  "guestbook.close": "[CLOSE]",
  "guestbook.close_aria": "Close guestbook log",
  "guestbook.entries_aria": "Guestbook log entries",
  "guestbook.submit": "[SIGN LOG]",
  "guestbook.submit_aria": "Send guestbook message",
  "guestbook.callsign_label": "Callsign (optional, max 12 characters):",
  "guestbook.callsign_placeholder": "CALLSIGN (OPTIONAL, MAX 12)",
  "guestbook.callsign_aria": "Callsign, optional, up to 12 alphanumeric characters",
  "guestbook.message_label": "Message (required, max 120 characters):",
  "guestbook.message_aria": "Guestbook message, required, maximum 120 characters",
  "guestbook.placeholder_msg": "Leave a note (max 120 chars)...",
  "guestbook.cooldown": "COOLDOWN:",
  "guestbook.error_empty": "MESSAGE CANNOT BE EMPTY.",
  "guestbook.esc_hint": "[ESC TO CLOSE]",
};

export function translateM2(key: string): string {
  return M2_EN_STRINGS[key] ?? key;
}
