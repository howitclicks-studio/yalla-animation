---
name: yalla-voice
description: Removes long pauses from a voice recording without cutting any word. Use when someone uploads an audio file and asks to remove pauses or silence, clean the voice, or types /yalla-voice. ينظف الصوت ويشيل السكتات الطويلة.
---

# Yalla Voice

Cleans a voiceover (ElevenLabs, a phone recording, any mp3, wav, m4a or ogg) so it sounds tight on YouTube.

1. Start straight away. No questions. If no audio is attached, ask for it in one line.
2. Run `python3 scripts/clean.py "INPUT" "NAME_clean.mp3"` from this skill's folder. It keeps every word and shortens each pause over 0.30 s to 0.30 s.
3. Check the printed line: "after" must be shorter than "before". If it says 0 pauses, say the voice was already tight.
4. Send the new mp3 back as a file. Never change the speed, pitch or order of the words.
5. Reply in the user's language, in two short lines: the length before and after, and that they should listen once.

If they want it tighter, run again on the original file with `--max 0.20`. If it feels rushed, use `--max 0.45`.
For "same for this" (نفس الشي لهذا) with a new file, repeat with the same setting.
You cannot hear the sound, so do not claim that you listened to it.
