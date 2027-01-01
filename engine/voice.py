#!/usr/bin/env python3
"""Generate narration per chapter with ElevenLabs (with timestamps) and build a global timeline.
usage: python3 voice.py VIDEO_DIR
VIDEO_DIR/script.json = {"chapters":[{"name":..., "text":...}, ...]}
outputs: VIDEO_DIR/voice/ch_XX.mp3 + ch_XX.json, VIDEO_DIR/voice.wav, VIDEO_DIR/timeline.json
"""
import json, sys, os, base64, subprocess, urllib.request, time
import numpy as np

VOICE = "aQROLel5sQbj1vuIVi6B"
MODEL = "eleven_v4"
SR = 44100
GAP = 0.55  # seconds between chapters

def tts(text, out_mp3, out_json):
    if os.path.exists(out_mp3) and os.path.exists(out_json):
        return json.load(open(out_json))
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128"
    body = json.dumps({"text": text, "model_id": MODEL,
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.2, "use_speaker_boost": True}}).encode()
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, data=body, headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.loads(r.read())
            break
        except Exception as e:
            print("tts error", e, file=sys.stderr)
            if hasattr(e, 'read'):
                print(e.read()[:400], file=sys.stderr)
            time.sleep(5 * (attempt + 1))
    else:
        raise SystemExit("TTS failed")
    open(out_mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    al = d.get("alignment") or d.get("normalized_alignment")
    json.dump(al, open(out_json, "w"), ensure_ascii=False)
    return al

def decode(mp3):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def words_from(al, text, t0, char0):
    chars = al["characters"]; st = al["character_start_times_seconds"]; en = al["character_end_times_seconds"]
    words = []; cur = ""; ws = None; we = None; ci0 = None
    for i, ch in enumerate(chars):
        if ch.isspace():
            if cur:
                words.append({"w": cur, "s": round(t0 + ws, 3), "e": round(t0 + we, 3), "c": char0 + ci0})
                cur = ""
            continue
        if not cur:
            ws = st[i]; ci0 = i
        cur += ch; we = en[i]
    if cur:
        words.append({"w": cur, "s": round(t0 + ws, 3), "e": round(t0 + we, 3), "c": char0 + ci0})
    return words

def main():
    vd = sys.argv[1]
    sc = json.load(open(os.path.join(vd, "script.json")))
    os.makedirs(os.path.join(vd, "voice"), exist_ok=True)
    pieces = []; t = 0.6; words = []; chapters = []; full = ""
    pieces.append(np.zeros(int(SR * 0.6), np.float32))
    for i, ch in enumerate(sc["chapters"]):
        text = ch["text"].strip()
        mp3 = os.path.join(vd, "voice", f"ch_{i:02d}.mp3"); js = os.path.join(vd, "voice", f"ch_{i:02d}.json")
        al = tts(text, mp3, js)
        a = decode(mp3)
        chapters.append({"i": i, "name": ch.get("name", ""), "start": round(t, 3), "dur": round(len(a) / SR, 3)})
        words += words_from(al, text, t, len(full))
        full += text + " "
        pieces.append(a)
        t += len(a) / SR
        pieces.append(np.zeros(int(SR * GAP), np.float32)); t += GAP
    pieces.append(np.zeros(int(SR * 1.2), np.float32)); t += 1.2
    y = np.concatenate(pieces)
    import wave
    with wave.open(os.path.join(vd, "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({"duration": round(len(y) / SR, 3), "chapters": chapters, "words": words, "text": full}, open(os.path.join(vd, "timeline.json"), "w"), ensure_ascii=False)
    print("duration", round(len(y) / SR, 1), "s; words", len(words))

if __name__ == "__main__":
    main()
