/* Партнёрская программа · контакты с темой и черновиком. Ничего не отправляется автоматически. */
(function () {
  var C = window.OE_GEN, $ = function (id) { return document.getElementById(id); };
  var msg = $('c-msg'), topicBox = $('c-pick'), topicT = $('c-topic'), back = $('c-back');
  var MAIL = 'optimusbg@mail.ru';
  var state = { topic: '', project: '' };
  var lastProject = '';   /* проект, из карточки которого перешли к услуге */

  function q(s) { return '„' + s + '“'; }
  function compose(kind, project, service) {
    var pn = project ? C.projects[project] : '', sn = service ? C.services[service] : '';
    if (kind === 'view') return { topic: 'Оглед · ' + pn, text: 'Здравейте! Искам да уговоря оглед в комплекс ' + q(pn) + '.\nДата и час — …\nЖелания на клиента — …' };
    if (kind === 'select') return { topic: 'Подбор на имоти', text: 'Здравейте! Моля, подберете варианти за мой клиент.\nЛокация — …\nБюджет — …\nСрокове — …' };
    if (kind === 'service') {
      var extra = service === 'renovation' ? '\nМоля, изпратете примери на завършени работи.' : '\nМоля, разкажете повече за условията.';
      return { topic: 'Услуга · ' + sn + (pn ? ' · ' + pn : ''), text: 'Здравейте! Интересувам се от услугата ' + q(sn) + (pn ? ' за проект ' + q(pn) : '') + '.' + extra };
    }
    return { topic: '', text: '' };
  }
  function updateMail() {
    $('c-mail').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(state.topic || 'Optimus Estate') + '&body=' + encodeURIComponent(msg.value);
  }
  function setTopic(kind, project, service) {
    var c = compose(kind, project, service);
    state.topic = c.topic; state.project = project || '';
    topicBox.hidden = !c.topic; topicT.textContent = c.topic;
    msg.value = c.text; updateMail();
    if (project) { back.hidden = false; back.href = '#project-' + project; back.textContent = '← Обратно към ' + C.projects[project]; }
    else back.hidden = true;
  }
  msg.addEventListener('input', updateMail);
  $('c-x').addEventListener('click', function () { state.topic = ''; topicBox.hidden = true; msg.value = ''; back.hidden = true; updateMail(); msg.focus(); });
  $('c-copy').addEventListener('click', function () {
    var done = function () { $('c-copied').textContent = 'Текстът е копиран.'; };
    var fail = function () { msg.focus(); msg.select(); $('c-copied').textContent = 'Текстът е маркиран: копирайте го с Ctrl+C.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg.value).then(done, fail); else fail();
  });
  function goContacts() {
    if (location.hash !== '#contacts') history.pushState(null, '', '#contacts');
    $('contacts').scrollIntoView({ block: 'start' });
    msg.focus({ preventScroll: true });
  }

  /* Кнопки с темой: «Уговорете оглед», «Заявете подбор», услуги */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-topic]'); if (!b) return;
    var kind = b.dataset.topic, project = b.dataset.project || '', service = b.dataset.service || '';
    if (kind === 'service' && !project) project = lastProject;
    setTopic(kind, project, service); goContacts();
  });

  /* Услуга в карточке → пояснение в блоке «Инструменты», запоминаем исходный проект */
  document.querySelectorAll('.tag[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      lastProject = a.dataset.project;
      document.querySelectorAll('.tool .from').forEach(function (p) { p.hidden = true; });
      var tool = $(a.dataset.service), from = tool.querySelector('.from');
      from.hidden = false; from.textContent = 'За проект: ' + C.projects[lastProject];
      document.querySelectorAll('.tool').forEach(function (t) { t.classList.toggle('hl', t === tool); });
      setTimeout(function () { tool.focus({ preventScroll: true }); }, 0);
    });
  });

  /* Переключатель языка сохраняет якорь выбранного проекта */
  function langHash() {
    var h = /^#project-/.test(location.hash) ? location.hash : '';
    document.querySelectorAll('.lang a').forEach(function (a) { a.href = a.href.split('#')[0] + h; });
  }
  window.addEventListener('hashchange', langHash); langHash();

  $('toTop').addEventListener('click', function (e) { e.preventDefault(); window.scrollTo(0, 0); });
  updateMail();
})();
