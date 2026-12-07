(() => {
  'use strict';
  const WHATSAPP_URL = 'https://wa.me/5567998458335';
  const ADDRESS = 'Rua Manoel Santiago, 850 — Jardim Itaipú, Dourados/MS';
  const SERVICES = [
    ['Cabelo', 'Corte, escova, coloração, tratamentos'],
    ['Mechas / Morena iluminada', 'Mechas, luzes, morena iluminada'],
    ['Mãos e pés', 'Manicure, pedicure, cuidados com unhas'],
    ['Estética', 'Sobrancelhas, cílios, depilação, maquiagem, pele, massagens'],
    ['Noivas e eventos', 'Produção para noivas, madrinhas e eventos']
  ];
  const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const PERIODS = ['Manhã (7h–12h)', 'Tarde (12h–17h)', 'Fim da tarde (17h–19h)', 'A combinar'];
  const marker = document.querySelector('script[data-prebook]');
  const preselected = (marker?.dataset.preselect || '').split('|').filter(Boolean);

  const option = (type, name, value, index, detail, checked) => {
    const id = `prebook-${name}-${index}`;
    const text = detail ? `<span><strong>${value}</strong><small>${detail}</small></span>` : `<span>${value}</span>`;
    return `<label class="prebook-option" for="${id}"><input type="${type}" id="${id}" name="${name}" value="${value}" aria-label="${value}"${checked ? ' checked' : ''}>${text}</label>`;
  };
  const markup = `
<button type="button" class="prebook-fab" id="prebook-open" aria-haspopup="dialog" aria-controls="prebook-dialog">Pré-agendamento</button>
<div class="prebook-backdrop" id="prebook-backdrop" hidden>
  <div class="prebook-dialog" id="prebook-dialog" role="dialog" aria-modal="true" aria-labelledby="prebook-title" aria-describedby="prebook-desc" tabindex="-1">
    <div class="prebook-header">
      <h2 id="prebook-title">Pré-agendamento</h2>
      <button type="button" class="prebook-close" id="prebook-close" aria-label="Fechar pré-agendamento">×</button>
    </div>
    <p id="prebook-desc">Marque o que você procura e envie pelo WhatsApp. Sem nada marcado, enviamos uma consulta geral.</p>
    <form id="prebook-form" novalidate aria-label="Formulário de pré-agendamento">
      <fieldset class="prebook-fieldset"><legend>Serviços <span>(opcional)</span></legend>
        <div class="prebook-options prebook-options-services">${SERVICES.map(([v, d], i) => option('checkbox', 'servico', v, i, d, preselected.includes(v))).join('')}</div>
      </fieldset>
      <fieldset class="prebook-fieldset"><legend>Dias da semana <span>(opcional)</span></legend>
        <div class="prebook-options prebook-options-days">${DAYS.map((v, i) => option('checkbox', 'dia', v, i, '', false)).join('')}</div>
      </fieldset>
      <fieldset class="prebook-fieldset"><legend>Turno preferido</legend>
        <div class="prebook-options prebook-options-periods">${PERIODS.map((v, i) => option('radio', 'turno', v, i, '', v === 'A combinar')).join('')}</div>
      </fieldset>
      <p class="prebook-address"><strong>Onde ir:</strong> ${ADDRESS}</p>
      <a class="prebook-send hero-cta" id="prebook-send" href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" aria-label="Enviar pré-agendamento no WhatsApp">Enviar no WhatsApp <span aria-hidden="true">→</span></a>
      <p class="prebook-note">Abre em nova aba. O horário só será confirmado após combinar os detalhes com a equipe.</p>
    </form>
  </div>
</div>`;
  document.body.insertAdjacentHTML('beforeend', markup);

  const fab = document.getElementById('prebook-open');
  const backdrop = document.getElementById('prebook-backdrop');
  const dialog = document.getElementById('prebook-dialog');
  const closeButton = document.getElementById('prebook-close');
  const form = document.getElementById('prebook-form');
  const send = document.getElementById('prebook-send');
  let lastFocus = null;
  let blocked = [];

  const checked = name => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);
  const buildMessage = () => {
    const services = checked('servico');
    const days = checked('dia');
    const period = form.querySelector('input[name="turno"]:checked')?.value || 'A combinar';
    return [
      'Olá! Gostaria de consultar a disponibilidade para um pré-agendamento.',
      services.length ? `Serviços: ${services.join(', ')}` : 'Serviços: gostaria de consultar os serviços disponíveis',
      `Dias de preferência: ${days.length ? days.join(', ') : 'A combinar'}`,
      `Turno de preferência: ${period}`
    ].join('\n');
  };
  const updateLink = () => { send.href = `${WHATSAPP_URL}?text=${encodeURIComponent(buildMessage())}`; };
  const focusables = () => [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')].filter(el => el.offsetParent !== null);

  const open = () => {
    if (!backdrop.hidden) return;
    lastFocus = document.activeElement;
    updateLink();
    backdrop.hidden = false;
    document.body.classList.add('prebook-is-open');
    blocked = [...document.body.children].filter(el => el !== backdrop).map(el => [el, el.hasAttribute('inert')]);
    blocked.forEach(([el]) => el.setAttribute('inert', ''));
    dialog.focus();
  };
  const close = () => {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.classList.remove('prebook-is-open');
    blocked.forEach(([el, wasInert]) => { if (!wasInert) el.removeAttribute('inert'); });
    blocked = [];
    (lastFocus && document.contains(lastFocus) ? lastFocus : fab).focus();
  };

  fab.addEventListener('click', open);
  document.querySelectorAll('[data-prebook-open]').forEach(el => { el.hidden = false; el.addEventListener('click', open); });
  closeButton.addEventListener('click', close);
  backdrop.addEventListener('click', event => { if (event.target === backdrop) close(); });
  form.addEventListener('change', updateLink);
  form.addEventListener('submit', event => event.preventDefault());
  send.addEventListener('click', () => { updateLink(); setTimeout(close, 0); });
  document.addEventListener('keydown', event => {
    if (backdrop.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener('pageshow', updateLink);
  updateLink();

  // Abertura direta via link externo (ex: Perfil da Empresa no Google)
  const params = new URLSearchParams(window.location.search);
  if (params.get('agendar') === '1') {
    const requestedService = params.get('servico');
    if (requestedService) {
      const match = [...form.querySelectorAll('input[name="servico"]')].find(
        (input) => input.value.toLowerCase() === requestedService.trim().toLowerCase()
      );
      if (match) {
        match.checked = true;
        updateLink();
      }
    }
    document.getElementById('prebook-open')?.click();
  }
})();
