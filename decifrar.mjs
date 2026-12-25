// A foto está cifrada no repositório. Na Vercel, a chave vem da variável FOTO_CHAVE.
import {createDecipheriv} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
const k = process.env.FOTO_CHAVE;
if (!k) console.warn('Sem FOTO_CHAVE: o site usa o desenho das gaivotas.');
else {
  const b = readFileSync('foto.cifrada'), d = createDecipheriv('aes-256-gcm', Buffer.from(k, 'hex'), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  writeFileSync('public/foto.jpg', Buffer.concat([d.update(b.subarray(28)), d.final()]));
  console.log('Foto decifrada.');
}
