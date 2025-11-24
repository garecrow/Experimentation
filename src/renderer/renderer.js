const channelEl = document.getElementById('channel');
const membersEl = document.getElementById('members');
const notificationsEl = document.getElementById('notifications');
const connectionStatusEl = document.getElementById('connectionStatus');
const muteButton = document.getElementById('muteButton');
const deafenButton = document.getElementById('deafenButton');
const clickthroughCheckbox = document.getElementById('clickthrough');
const themeSelect = document.getElementById('theme');
const toggleOverlayBtn = document.getElementById('toggleOverlay');

const notifications = [];

function renderVoiceState(state) {
  if (!state?.channelId) {
    channelEl.textContent = 'Join a voice channel to begin';
    membersEl.innerHTML = '';
    return;
  }

  channelEl.textContent = `Voice channel: ${state.channelId}`;
  membersEl.innerHTML = '';

  state.members.forEach((member) => {
    const li = document.createElement('li');
    li.className = 'member';

    const avatar = document.createElement('div');
    avatar.className = 'member__avatar';
    avatar.textContent = member.username?.[0]?.toUpperCase() ?? '?';

    const name = document.createElement('div');
    name.className = 'member__name';
    name.textContent = `${member.username}#${member.discriminator}`;

    const stateRow = document.createElement('div');
    stateRow.className = 'member__state';

    if (member.muted) {
      const tag = document.createElement('span');
      tag.className = 'tag tag--muted';
      tag.textContent = 'Muted';
      stateRow.appendChild(tag);
    }

    if (member.deafened) {
      const tag = document.createElement('span');
      tag.className = 'tag tag--deafened';
      tag.textContent = 'Deafened';
      stateRow.appendChild(tag);
    }

    li.append(avatar, name, stateRow);
    membersEl.appendChild(li);
  });
}

function renderNotification(notification) {
  notifications.unshift(notification);
  if (notifications.length > 5) notifications.pop();

  notificationsEl.innerHTML = '';
  notifications.forEach((note) => {
    const li = document.createElement('li');
    li.className = 'notification';

    const title = document.createElement('p');
    title.className = 'notification__title';
    title.textContent = note.title;

    const body = document.createElement('p');
    body.className = 'notification__body';
    body.textContent = note.body;

    li.append(title, body);
    notificationsEl.appendChild(li);
  });
}

function renderConnection(status) {
  connectionStatusEl.textContent = status.status;
  connectionStatusEl.dataset.status = status.status;
}

muteButton.addEventListener('click', () => {
  window.overlay?.toggleMute();
});

deafenButton.addEventListener('click', () => {
  window.overlay?.toggleDeafen();
});

clickthroughCheckbox.addEventListener('change', (event) => {
  window.overlay?.toggleClickthrough(event.target.checked);
});

themeSelect.addEventListener('change', (event) => {
  window.overlay?.setTheme(event.target.value);
});

let hidden = false;
toggleOverlayBtn.addEventListener('click', () => {
  hidden = !hidden;
  window.overlay?.toggleVisibility();
  toggleOverlayBtn.textContent = hidden ? 'Show overlay (Ctrl/Cmd+Shift+O)' : 'Hide overlay (Ctrl/Cmd+Shift+O)';
});

window.overlay?.onVoiceState(renderVoiceState);
window.overlay?.onNotification(renderNotification);
window.overlay?.onConnection(renderConnection);
window.overlay?.onVisibility((visible) => {
  hidden = !visible;
  toggleOverlayBtn.textContent = hidden ? 'Show overlay (Ctrl/Cmd+Shift+O)' : 'Hide overlay (Ctrl/Cmd+Shift+O)';
});
