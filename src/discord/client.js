const { Client } = require('discord-rpc');
const EventEmitter = require('events');

const APPLICATION_ID = '1101465511355605074';

class DiscordOverlayClient extends EventEmitter {
  constructor() {
    super();
    this.client = new Client({ transport: 'ipc' });
    this.connected = false;
    this.currentChannel = null;
    this.voiceStates = new Map();
  }

  async connect() {
    try {
      await this.client.login({ clientId: APPLICATION_ID });
      this.connected = true;
      this.emit('connection', { status: 'connected' });
      this.registerHandlers();
      await this.subscribeToVoice();
    } catch (error) {
      this.connected = false;
      this.emit('connection', { status: 'error', error: error.message });
      setTimeout(() => this.connect(), 3000);
    }
  }

  registerHandlers() {
    this.client.transport.once('close', () => {
      this.connected = false;
      this.emit('connection', { status: 'disconnected' });
      setTimeout(() => this.connect(), 2000);
    });

    this.client.on('VOICE_STATE_CREATE', (event) => {
      this.upsertVoiceState(event.user, event.channel_id, event.suppress || event.self_mute, event.self_deaf);
    });

    this.client.on('VOICE_STATE_UPDATE', (event) => {
      this.upsertVoiceState(event.user, event.channel_id, event.suppress || event.self_mute, event.self_deaf);
    });

    this.client.on('VOICE_STATE_DELETE', (event) => {
      this.voiceStates.delete(event.user?.id);
      this.emitVoiceState();
    });

    this.client.on('CHANNEL_SELECT', (event) => {
      this.currentChannel = event.channel_id;
      this.emitVoiceState();
    });

    this.client.on('NOTIFICATION_CREATE', (event) => {
      this.emit('notification', {
        title: event.title,
        body: event.body,
        createdAt: Date.now()
      });
    });
  }

  async subscribeToVoice() {
    await this.client.subscribe('VOICE_CHANNEL_SELECT');
    await this.client.subscribe('VOICE_STATE_CREATE');
    await this.client.subscribe('VOICE_STATE_UPDATE');
    await this.client.subscribe('VOICE_STATE_DELETE');
    await this.client.subscribe('NOTIFICATION_CREATE');
  }

  upsertVoiceState(user, channelId, muted, deafened) {
    if (!user || !user.id) return;
    this.voiceStates.set(user.id, {
      id: user.id,
      username: user.username,
      discriminator: user.discriminator,
      avatar: user.avatar,
      channelId,
      muted,
      deafened
    });
    this.emitVoiceState();
  }

  emitVoiceState() {
    const members = Array.from(this.voiceStates.values()).filter((member) => member.channelId === this.currentChannel);
    this.emit('voice-state', {
      channelId: this.currentChannel,
      members
    });
  }

  async toggleMute() {
    if (!this.connected) return;
    const settings = await this.client.getVoiceSettings();
    await this.client.setVoiceSettings({ mute: !settings?.mute });
  }

  async toggleDeafen() {
    if (!this.connected) return;
    const settings = await this.client.getVoiceSettings();
    await this.client.setVoiceSettings({ deaf: !settings?.deaf });
  }
}

module.exports = DiscordOverlayClient;
