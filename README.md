# Yalla animation pipeline (render on GitHub)

Two skills from the Yalla Tech video (yalla-story, yalla-voice) plus a GitHub Actions workflow that renders a film on a runner, so nothing renders on the home PC.

## What is in here

- `skills/yalla-story` — the animation engine. Draws every shot in code (canvas), encodes with ffmpeg. Output 1920x1080, 30 fps, H.264 + AAC.
- `skills/yalla-voice` — removes long pauses from a voiceover without cutting words.
- `skills/yalla-story/projects/<name>/` — one film: `script.txt` (one spoken line per row), `vo.wav`, `story.js` (the shots), `cues.json` (music and effects), `timings.json` + `env.json` (from `align.py`, or `draft.py` when there is no voice yet).
- `scripts/render-in-actions.sh` — what the workflow runs.
- `.github/workflows/render.yml` — manual run (pick a project) or automatic on a push that touches `projects/`.

## Render a film

Actions → render → Run workflow → project name. The MP4 comes back as the `film-<project>` artifact.

## Add a film

1. Put the voiceover at `skills/yalla-story/projects/<name>/vo.wav` and the spoken lines in `script.txt`.
2. `cd skills/yalla-story && python3 scripts/align.py ../../projects/<name> ../../skills/yalla-story/projects/<name>/vo.wav`
3. Write `story.js` (copy shots from `projects/example_mind_reader/story.js`), check frames with `node engine/render.js ../../projects/<name> sheet 0.5 1.4 ...`
4. Write `cues.json` with the same duration as the film.
5. Push. The runner renders and uploads the MP4.

Private repo: the free plan covers 2000 Actions minutes a month; a 60-second film takes about 2 minutes of runner time.

## Local use

Same commands without Actions: `bash skills/yalla-story/scripts/setup.sh light`, then `bash scripts/render-in-actions.sh test_key`.
