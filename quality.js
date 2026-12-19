// Araç 1: Kalite ve FPS (patchVideo)
import { $, setStatus } from './util.js';
import { loadClient } from './loader.js';

let outputUrl;

export function initQuality() {
  $('process').onclick = async () => {
    const file = $('video').files[0];
    const status = $('status');
    if (!file) return setStatus(status, 'Önce bir MP4 dosyası seç.', 'err');

    $('process').disabled = true;
    $('download').hidden = true;
    try {
      setStatus(status, 'Cihazında işleniyor…');
      const { patchVideo } = await loadClient();
      const result = await patchVideo(file, {
        postingDevice: $('method').value,
        assetsBaseURL: 'https://compressbase.com',
        onStatus: m => setStatus(status, m)
      });
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      outputUrl = URL.createObjectURL(result);
      $('download').href = outputUrl;
      $('download').download = file.name.replace(/\.mp4$/i, '') + '_quality_fps.mp4';
      $('download').hidden = false;
      setStatus(status, 'Hazır. Videon cihazından çıkmadı.', 'done');
    } catch (error) {
      setStatus(status, error.message || 'İşlem başarısız oldu.', 'err');
    } finally {
      $('process').disabled = false;
    }
  };
}
