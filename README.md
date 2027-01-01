# PulseRemix

**استودیوی فارسی ریمیکس و ویرایش آهنگ** · **Local audio editing and remixing with a Persian interface**

[Downloads / دریافت نسخه‌ها](https://github.com/loyal1365s/PulseRemix/releases) · [راهنمای فارسی](GUIDE.fa.md) · [English guide](GUIDE.en.md) · [Source ZIP](https://github.com/loyal1365s/PulseRemix/archive/refs/heads/main.zip)

## شروع سریع

بستهٔ Web را از حالت فشرده خارج کنید و `dist/index.html` را باز کنید. یک فایل را روی صفحه بکشید یا با مترونوم امتحان کنید. برای حفظ هویت آهنگ، «تنظیم دوبارهٔ ملودی ← ریمیکس با حفظ اجرای اصلی» را انتخاب کنید. بعد از مقایسه با اصل، فرمت را انتخاب کنید و «ساخت و دانلود» را بزنید.

## امکانات

| بخش | قابلیت‌ها |
|---|---|
| ورود و پخش | انتخاب یا کشیدن فایل، تغییر آهنگ، تست مترونوم، شکل موج، پرش زمانی، توقف، تکرار، کلید فاصله و مقایسهٔ اصل و خروجی |
| تحلیل | مدت، سطح اوج، کانال‌ها، نرخ نمونه‌برداری پس از رمزگشایی، گام احتمالی و جایگزین، تمپو و تغییرات آن، بازه‌های شنیدنی ۸ ثانیه‌ای، تراکم تأکیدها و تخمین خانوادهٔ سبک |
| تنظیم مدت | حفظ ضبط اصلی در بازهٔ ۳ تا ۵ دقیقه، تکرار یا حذف از میانه با اتصال نرم، زمان دقیق ۳، ۴ یا ۵ دقیقه، شنیدن محل اتصال، انتخاب جایگزین در صورت وجود و تنظیم بلندی تا ۳ دسی‌بل افزایش |
| برش و ضرب | انتخاب ابتدا و انتها، کل آهنگ یا پرانرژی‌ترین ۱۶ ضرب، ضرب‌گیری دستی، نصف و دو برابر کردن تمپو، بازگشت به تشخیص اولیه، جابه‌جایی میلی‌ثانیه‌ای، دنبال کردن تغییر سرعت و حذف درام و برش ریتمیک |
| ریمیکس با افکت | تشخیص خودکار، درام هماهنگ با ضرب ورودی، الگوی دستی ۴/۴ با ۱۶ گام یا ۶/۸ با ۱۲ گام برای کیک، اسنیر و های‌هت، انتخاب تصادفی، ذخیرهٔ محلی، فراخوانی و بازنشانی تنظیمات |
| شش سبک | کلاب هاوس، لوفای، تکنو، ترپ، اسلو و ریورب، اسپید آپ |
| کنترل صدا | سرعت، شدت درام، بیس، صدای زیر، اکو، ریورب، سایدچین، تکرار ریتمیک، پهنای استریو، اشباع و محو ابتدا و انتها |
| تنظیم دوبارهٔ ملودی | ریمیکس روی ضبط اصلی با تقویت ضرب‌های بیس، اکو و تغییر پهنا، بازنوازی ترنس و هاوس ملودیک یا اجرای طیفی، تشخیص هارمونیک‌ها و نت‌های کشیده، شش رنگ صوتی، تنظیم جزئیات، برجستگی ملودی، شمارهٔ نسخه و پرش بین بخش‌ها |
| کاهش وکال در مرورگر | کاهش مرکز استریو یا پردازش تطبیقی، تنظیم شدت، شنیدن و ذخیرهٔ موسیقی یا قسمت حذف‌شده |
| جداسازی محلی | Demucs یا UVR 6 با مدل‌های دوخروجی MDX-Net و VR Arc، بازخوانی مدل‌ها، میانگین دو مدل، گزینهٔ CPU و دریافت جداگانهٔ ساز و خواننده |
| میکسر | ورود خروجی UVR، تنظیم مستقل صدای خواننده و سازها، پیش‌شنیدن، ذخیره و ارسال میکس به بخش تنظیم |
| فایل و حریم خصوصی | پردازش روی دستگاه، راهنمای داخلی، دریافت نسخهٔ آفلاین، فونت فارسی تعبیه‌شده، MP3 با نرخ ۱۹۲ یا ۳۲۰ کیلوبیت و WAV با عمق ۱۶ یا ۲۴ بیت، لینک دانلود جایگزین |

ورودی MP3، WAV، FLAC، M4A و OGG به پشتیبانی مرورگر وابسته است. تغییر سرعت روی زیر و بمی هم اثر دارد. بازنوازی ساز مجازی برای قطعات بی‌کلام با ضرب منظم مناسب‌تر است. در فایل مونو فقط کاهش تطبیقی مرورگر در دسترس است. جداسازی کامل، تشخیص دقیق سبک و بازسازی آواز تضمین نمی‌شوند.

<a id="desktop"></a>

## نسخهٔ دسکتاپ و مدل‌ها

بستهٔ Desktop شامل فایل‌های وب، کد پایتون و دو اجراکنندهٔ ویندوز است. Python 3.11 و مدل‌ها جدا نصب می‌شوند. برای Demucs از `desktop/Start-Pulse.cmd` و برای UVR 6 از `desktop/Start-UVR.cmd` استفاده کنید. [مراحل نصب، انتخاب مدل و رفع خطا](GUIDE.fa.md)

## Quick start

Extract the Web archive and open `dist/index.html`. Drop an audio file or try the metronome. To preserve the recording, choose **تنظیم دوبارهٔ ملودی** and then **ریمیکس با حفظ اجرای اصلی**. Compare the original and processed audio, choose a format and press **ساخت و دانلود**. The [English guide](GUIDE.en.md) maps actions to Persian controls.

## Feature reference

| Area | Included tools |
|---|---|
| Input and playback | File picker, drag and drop, replace track, metronome, waveform seeking, play, pause, stop, loop, Space shortcut and original/processed comparison |
| Analysis | Duration, peak level, channels, decoded sample rate, estimated key and alternative, BPM and tempo variation, clickable eight-second segments, accent density and approximate style detection |
| Duration editing | Automatic 3–5 minute range, fixed 3/4/5 minutes, middle repeats or cuts with crossfades, auditionable joins, alternative phrases when available and optional gain with up to 3 dB boost |
| Timing | Trim in seconds, full song or strongest 16 beats, tap tempo, half/double/reset BPM, millisecond offset, variable tempo following and drum/chop protection |
| Effects remix | Automatic settings, input-triggered drums, manual kick/snare/hi-hat sequencer with 16 steps in 4/4 or 12 in 6/8, shuffle, local settings save/recall and reset |
| Six presets | Club House, Lo-Fi, Techno, Trap, Slow & Reverb, Speed Up |
| Sound controls | Speed, drum level, bass, treble, echo, reverb, sidechain, rhythmic repeats, stereo width, saturation and fades |
| Arrangement | Source-preserving bass accents, echo and stereo motion, melodic trance, melodic house and spectral replay, harmonic and sustained-note tracking, six tones, detail and melody controls, variation seed and section navigation |
| Browser vocals | Adjustable stereo center reduction or adaptive filtering, preview and export of backing or removed signal |
| Local separation | Demucs or UVR 6, two-output MDX-Net and VR Arc models, model rescan, two-model averaging, CPU option and individual stem downloads |
| Stem mixer | Import UVR stems, adjust levels independently, preview, download or send a mix to the arranger |
| Offline and export | On-device processing, built-in help, downloadable offline HTML, embedded font, MP3 at 192/320 kbps or WAV at 16/24 bits, fallback download link |

MP3, WAV, FLAC, M4A and OGG decoding depends on the browser. Speed changes also affect pitch. Synthesized arrangements work best with steady instrumental music. Notes and genre estimates may be wrong. Mono audio uses adaptive reduction in the browser. Vocal removal can attenuate instruments or leave vocals behind.

### Desktop setup

The Desktop archive includes the web app, Python source and Windows launchers. Install Python 3.11 separately. Run `desktop/Start-Pulse.cmd` for Demucs or `desktop/Start-UVR.cmd` for installed UVR 6 models. Initial dependencies or weights may require internet access. [Setup and troubleshooting](GUIDE.en.md)

Manual Demucs setup on systems with Python 3.11 and compatible wheels:

```sh
python3.11 -m venv desktop/.venv
desktop/.venv/bin/python -m pip install -r desktop/requirements.txt
desktop/.venv/bin/python desktop/pulse.py
```

### Verification and credits

Run from a source checkout with Node.js 18+ and Python 3.11. Local adapter tests simulate the model executables. They do not measure real separation quality.

```sh
for test in tests/*.cjs; do node "$test" || exit 1; done
python3 tests/desktop.py
python3 tests/uvr.py
```

Embedded Noto Sans Arabic uses SIL OFL 1.1. The replaceable lamejs 1.2.1 encoder uses [LAME](https://lame.sourceforge.net/) and [LGPL-3.0](dist/licenses/LGPL-3). See [encoder notices](dist/licenses/LAME.txt) and [source](https://github.com/zhuker/lamejs). Optional integrations include [Demucs](https://github.com/facebookresearch/demucs) and [UVR 6](https://github.com/Anjok07/ultimatevocalremovergui/releases). Model weights are distributed separately.
