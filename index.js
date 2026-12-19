require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits, ChannelType } = require('discord.js');

const { DISCORD_TOKEN, GUILD_ID, PANEL_PASSWORD, PORT = 3000 } = process.env;
if (!DISCORD_TOKEN || !GUILD_ID || !PANEL_PASSWORD) {
  console.error('.env eksik: DISCORD_TOKEN, GUILD_ID, PANEL_PASSWORD gerekli');
  process.exit(1);
}

let client = null;
let active = false;

async function startBot() {
  if (active) return;
  client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
  client.once('ready', () => console.log('Bot hazır:', client.user.tag));
  client.on('messageCreate', (m) => {
    if (m.author.bot) return;
    if (m.content === '!ping') m.reply('Pong!');
  });
  await client.login(DISCORD_TOKEN);
  active = true;
}
async function stopBot() {
  if (!active) return;
  await client.destroy();
  client = null;
  active = false;
}

const app = express();
app.use(express.json());
app.use(express.static('public'));

const auth = (req, res, next) =>
  req.headers['x-panel-password'] === PANEL_PASSWORD ? next() : res.status(401).json({ error: 'Şifre yanlış' });

app.get('/api/status', auth, (req, res) => {
  res.json({ active, tag: active && client.user ? client.user.tag : null });
});
app.post('/api/bot/start', auth, async (req, res) => {
  try { await startBot(); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/bot/stop', auth, async (req, res) => {
  await stopBot(); res.json({ ok: true });
});
app.get('/api/channels', auth, async (req, res) => {
  if (!active) return res.status(400).json({ error: 'Bot kapalı' });
  const guild = await client.guilds.fetch(GUILD_ID);
  const chans = await guild.channels.fetch();
  res.json(chans.filter(c => c.type === ChannelType.GuildText || c.type === ChannelType.GuildVoice)
    .map(c => ({ id: c.id, name: c.name, type: c.type === ChannelType.GuildVoice ? 'ses' : 'yazı' })));
});
app.post('/api/channels', auth, async (req, res) => {
  if (!active) return res.status(400).json({ error: 'Bot kapalı' });
  const name = String(req.body.name || '').trim().slice(0, 90);
  if (!name) return res.status(400).json({ error: 'Kanal adı boş' });
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const ch = await guild.channels.create({
      name, type: req.body.type === 'ses' ? ChannelType.GuildVoice : ChannelType.GuildText
    });
    res.json({ ok: true, id: ch.id, name: ch.name });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/channels/:id', auth, async (req, res) => {
  if (!active) return res.status(400).json({ error: 'Bot kapalı' });
  try {
    const ch = await client.channels.fetch(req.params.id);
    await ch.delete(); res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, () => console.log('Panel: http://localhost:' + PORT));
