// CompressBase modülleri dışarıdan, ihtiyaç olduğunda yüklenir.
export const LOAD_ERROR =
  'CompressBase modülü yüklenemedi. Siteyi dosyadan açma; bir web sunucusundan aç ve internet bağlantını kontrol et.';

let clientMod, downMod;

export async function loadClient() {
  try { return clientMod ??= await import('https://compressbase.com/method-api/client.mjs'); }
  catch { throw new Error(LOAD_ERROR); }
}

export async function loadDownscale() {
  try { return downMod ??= await import('https://compressbase.com/method-api/downscale.mjs'); }
  catch { throw new Error(LOAD_ERROR); }
}
