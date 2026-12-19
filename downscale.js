// Araç 2: 1080p'ye küçült (downscaleVideo)
import { $, setStatus } from './util.js';
import { loadDownscale } from './loader.js';

let controller, downloadUrl;

export function initDownscale() {
  $('cancel').onclick = () => controller?.abort();

  $('start').onclick = async () => {
    const file = $('source').files[0];
    const msg = $('message');
    if (!file) return setStatus(msg, 'Önce bir video dosyası seç.', 'err');

    controller = new AbortController();
    $('start').disabled = true;
    $('cancel').disabled = false;
    $('result').hidden = true;
    $('bar').style.width = '0';
    try {
      const { downscaleVideo } = await loadDownscale();
      const mp4 = await downscaleVideo(file, {
        signal: controller.signal,
        onStatus: t => setStatus(msg, t),
        onProgress: f => { $('bar').style.width = (f * 95) + '%'; }
      });
      controller.signal.throwIfAborted();
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = URL.createObjectURL(mp4);
      $('result').href = downloadUrl;
      $('result').download = 'compressbase_1080p.mp4';
      $('result').hidden = false;
      $('bar').style.width = '100%';
      setStatus(msg, 'Hazır. İndirebilirsin.', 'done');
    } catch (error) {
      setStatus(msg, error.message || 'İşlem durduruldu.', 'err');
    } finally {
      $('start').disabled = false;
      $('cancel').disabled = true;
    }
  };
}
