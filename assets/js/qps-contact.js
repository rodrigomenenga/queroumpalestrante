(() => {
  const form = document.querySelector('[data-qps-lead-form]');
  if (!form) return;
  const status = form.querySelector('[data-qps-form-status]');
  const note = form.querySelector('[data-qps-form-note]');
  const show = (html) => { if (status) { status.hidden = false; status.innerHTML = html; } };
  const track = (event, params = {}) => { try { if (typeof window.gtag === 'function') window.gtag('event', event, params); } catch (_) {} };
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const required = ['name','email','whatsapp','city_state','message_context'];
    for (const k of required) {
      if (!String(data[k] || '').trim()) { show('<strong>Faltou uma informação.</strong><br>Preencha nome, e-mail, WhatsApp, cidade/UF e contexto.'); return; }
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(data.email||''))) { show('<strong>E-mail inválido.</strong><br>Confira o endereço e tente novamente.'); return; }
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }
    try {
      const res = await fetch(form.dataset.endpoint || '/api/lead', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(data) });
      if (!res.ok && res.status !== 202) throw new Error('delivery_failed');
      track('generate_lead', { method: data.company_url ? 'honeypot_suppressed' : 'endpoint', site: 'queroumpalestrante.com.br' });
      show('<strong>Mensagem enviada.</strong><br>Recebemos seu contato. O retorno será feito pelo e-mail informado.');
      if (note) note.textContent = 'Mensagem recebida pelo formulário seguro.';
      form.reset();
    } catch (_) {
      show('<strong>Não foi possível enviar agora.</strong><br>Tente novamente em instantes.');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Enviar mensagem'; }
    }
  });
})();
