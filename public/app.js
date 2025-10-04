const form = document.querySelector('#scout-form');
const responseWrapper = document.querySelector('#scout-response');
const loader = document.querySelector('#scout-loader');
const output = document.querySelector('#scout-output');

const toggleLoading = (isLoading) => {
  if (isLoading) {
    loader.hidden = false;
    output.hidden = true;
    responseWrapper.hidden = false;
  } else {
    loader.hidden = true;
    output.hidden = false;
  }
};

const renderMarkdown = (text) => {
  const formatted = text
    .split('\n\n')
    .map((block) => {
      if (block.startsWith('- ')) {
        const items = block
          .split('\n')
          .map((line) => `<li>${line.replace(/^-\s*/, '')}</li>`) // remove leading hyphen
          .join('');
        return `<ul>${items}</ul>`;
      }

      if (block.includes(':') && !block.includes('\n')) {
        const [title, detail] = block.split(':');
        return `<p><strong>${title.trim()}:</strong> ${detail.trim()}</p>`;
      }

      if (block.startsWith('##')) {
        return `<h3>${block.replace(/^##\s*/, '')}</h3>`;
      }

      if (block.startsWith('**') && block.endsWith('**')) {
        return `<h3>${block.replace(/\*\*/g, '')}</h3>`;
      }

      return `<p>${block}</p>`;
    })
    .join('');

  return formatted;
};

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const prompt = formData.get('prompt');

  toggleLoading(true);
  output.innerHTML = '';

  try {
    const response = await fetch('/api/ai-scout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      const { error } = await response.json();
      throw new Error(error || 'Something went wrong.');
    }

    const data = await response.json();
    const { message } = data;

    output.innerHTML = renderMarkdown(message || 'Scout could not craft a response.');
    responseWrapper.hidden = false;
  } catch (error) {
    output.innerHTML = `<p class="error">${error.message}</p>`;
    responseWrapper.hidden = false;
  } finally {
    toggleLoading(false);
  }
});

const productCards = document.querySelectorAll('.product-card');
productCards.forEach((card, index) => {
  card.style.animationDelay = `${index * 80}ms`;
});
