# PulseRemix user guide

[فارسی](GUIDE.fa.md) · [Feature list](README.md)

The interface is Persian. The labels below match the controls on screen.

## Make your first remix

1. Extract either ZIP, keep the folders together and open `dist/index.html` in a modern browser. Browser processing works offline without Python.
2. Select **تست با مترونوم** for a test signal or **انتخاب آهنگ** to choose your track. You can also drop a file on the page.
3. For a recognizable remix, select **تنظیم دوبارهٔ ملودی** and choose **ریمیکس با حفظ اجرای اصلی**. Leave the duration on automatic. Reduce the first slider and increase melody prominence for a lighter treatment.
4. Press **پخش** to listen. Use **اصلی** to compare the source. Click the waveform to seek or press Space to toggle playback.
5. Choose **فرمت خروجی**. Try MP3 at 320 kbps for listening or 24-bit WAV for editing. Press **ساخت و دانلود**. If automatic download is blocked, use the generated link before changing settings.

## Common tasks

- **Extend a short track** — Open **نسخهٔ جدید از اصل آهنگ**. Use automatic duration and audition each join by clicking its time. If the edit cuts through a lyric, try **انتخاب بخش دیگری از همین ضبط** when available. Fixed lengths can force off-beat edits.
- **Fix the beat** — Under **ریمیکس با افکت**, start with **تشخیص و تنظیم خودکار**. Use **نصف تمپو** for double-time detection. Enable tempo following for a live recording. Disable automatic drum matching to program the grid. Rows are kick, snare and hi-hat from top to bottom.
- **Reduce vocals** — Open **حذف صدای خواننده**. Disable strong center reduction if central instruments disappear. Try local separation for mono files. Switch to the removed signal to hear what was lost.

## Local separation on Windows

Extract the Desktop ZIP. Install 64-bit Python 3.11 with Python Launcher and verify it with `py -3.11 --version`. Choose one path.

- **Demucs** — Run `desktop/Start-Pulse.cmd`. The launcher installs dependencies in a virtual environment. The first separation downloads the model. This path uses the CPU.
- **UVR 6** — Install [UVR](https://github.com/Anjok07/ultimatevocalremovergui/releases) and a two-output vocal model producing Vocals and Instrumental. Run `desktop/Start-UVR.cmd`. If detection fails, set the environment variable `PULSE_UVR_CLI` to the full path of `UVR_CLI.exe` and restart. Run `UVR_CLI list-models` from its installation directory to check model names.

In the local page, load a track and open **حذف صدای خواننده**. For UVR, choose a primary model and optionally a different second model for equal-weight averaging. **بازخوانی مدل‌ها** rescans models. Try **فقط CPU** if GPU processing fails.

Press **جداسازی کامل فایل**. This processes the whole recording independently of browser trim and reduction strength. Keep the terminal open. The limit is 180 MiB after conversion to stereo 16-bit WAV. Download the two stems before changing tracks. Press Ctrl+C in the terminal to stop the service.

## Mix stems

Under **میکس خروجی‌های UVR**, choose the instrumental with **انتخاب سازها**. Add synchronized vocals with **انتخاب خواننده** if desired. The two active tracks must be within 100 ms of the same length. Vocals start at zero. Raise the vocal slider and use **پیش‌شنیدن** to preview, **دانلود میکس** to export or **ریمیکس این میکس** to send the mix to the arranger. Direct mixer download defaults to WAV when the main player has no source.

## Troubleshooting

If decoding fails, try a standard PCM WAV. If memory runs low, load a shorter file. Saved settings do not preserve audio. Separation can leave vocals or reverb in the backing track.
