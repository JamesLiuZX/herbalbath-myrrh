# What is said in a clip, as caption-sized lines with times. Prints JSON.
# usage: words.py <clip> [clip...]      (called by cut.mjs, which sets up the environment)
import json, sys
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8")
result = []
for clip in sys.argv[1:]:
    segments, _ = model.transcribe(clip, language="zh", beam_size=5, vad_filter=True, word_timestamps=True,
                                   condition_on_previous_text=False, initial_prompt="以下是新加坡街坊用普通话聊天，简体中文字幕。")
    lines = []
    for s in segments:
        for n, w in enumerate(s.words):
            text = w.word.strip()
            if not text:
                continue
            last = lines[-1] if lines else None
            # A new caption starts with a new phrase, after a pause, after punctuation, or at 13 characters.
            if last and n and w.start - last[1] < 0.3 and len(last[2]) + len(text) <= 13 and last[2][-1] not in "，。？！,.?!":
                last[1] = round(w.end, 2); last[2] += text
            else:
                lines.append([round(w.start, 2), round(w.end, 2), text])
    result.append({"file": clip, "words": [[a, b, t.strip("，。,. ")] for a, b, t in lines if t.strip("，。,. ")]})
print(json.dumps(result, ensure_ascii=False))
