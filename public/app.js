const form = document.querySelector('#stylist-form');
const input = document.querySelector('#stylist-input');
const thread = document.querySelector('#chat-thread');
const loader = document.querySelector('#chat-loader');
const quickPrompts = document.querySelectorAll('.quick-prompts [data-prompt]');

const conversation = [];

const escapeHtml = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatInline = (text = '') =>
  escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>');

const renderMarkdown = (text = '') => {
  const blocks = text.trim().split(/\n{2,}/);

  const html = blocks
    .map((block) => {
      if (!block.trim()) return '';
      const trimmed = block.trim();

      if (/^###\s+/.test(trimmed)) {
        return `<h4>${formatInline(trimmed.replace(/^###\s+/, ''))}</h4>`;
      }

      if (/^##\s+/.test(trimmed)) {
        return `<h3>${formatInline(trimmed.replace(/^##\s+/, ''))}</h3>`;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items = trimmed
          .split(/\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => line.replace(/^\d+\.\s+/, ''))
          .map((line) => `<li>${formatInline(line)}</li>`)
          .join('');
        return `<ol>${items}</ol>`;
      }

      if (/^-\s+/.test(trimmed) || /^\*\s+/.test(trimmed)) {
        const items = trimmed
          .split(/\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => line.replace(/^[-*]\s+/, ''))
          .map((line) => `<li>${formatInline(line)}</li>`)
          .join('');
        return `<ul>${items}</ul>`;
      }

      return `<p>${formatInline(trimmed).replace(/\n/g, '<br />')}</p>`;
    })
    .join('');

  return html || '<p>No details provided.</p>';
};

const scrollToBottom = () => {
  thread.scrollTop = thread.scrollHeight;
};

const addMessage = (role, content, options = {}) => {
  const bubble = document.createElement('div');
  bubble.className = `bubble bubble--${role}`;
  if (options.error) {
    bubble.classList.add('bubble--error');
  }
  bubble.innerHTML = role === 'user' ? `<p>${formatInline(content)}</p>` : renderMarkdown(content);
  thread.appendChild(bubble);
  scrollToBottom();
};

const setLoading = (isLoading) => {
  loader.hidden = !isLoading;
};

quickPrompts.forEach((button) => {
  button.addEventListener('click', () => {
    const prompt = button.dataset.prompt;
    if (!prompt) return;
    input.value = prompt;
    input.focus();
  });
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = input.value.trim();
  if (!prompt) return;

  addMessage('user', prompt);
  conversation.push({ role: 'user', content: prompt });
  input.value = '';
  input.style.height = '';
  setLoading(true);

  try {
    const response = await fetch('/api/ai-stylist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversation })
    });

    if (!response.ok) {
      const { error } = await response.json();
      throw new Error(error || 'The stylist is unavailable.');
    }

    const data = await response.json();
    const { message } = data;

    if (message) {
      conversation.push({ role: 'assistant', content: message });
      addMessage('assistant', message);
    } else {
      throw new Error('The stylist returned an empty response.');
    }
  } catch (error) {
    addMessage('assistant', error.message, { error: true });
  } finally {
    setLoading(false);
  }
});

// Auto-grow textarea for comfortable typing
const autoResize = (element) => {
  element.style.height = 'auto';
  element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
};

input?.addEventListener('input', () => autoResize(input));

// Animate chat bubbles on load for subtle polish
const initialBubbles = thread.querySelectorAll('.bubble');
initialBubbles.forEach((bubble, index) => {
  bubble.style.animationDelay = `${index * 80}ms`;
});
