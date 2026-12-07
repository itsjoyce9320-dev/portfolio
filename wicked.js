

(() => {
  const scene = document.querySelector('#wg-scene');
  const reset = document.querySelector('#wg-reset');
  const announcement = document.querySelector('#wg-announcement');
  const explored = new Set();
  const first = {
    share: {
      label: '开放诊断', delta: [15, 5],
      story: '奥斯卡在共享的梦境记录里发现一段无法匹配的记忆。乔治的任务档案没有这段记录。现在两人都看见了这处缺口。',
      dialogue: '这段记忆不应该存在。'
    },
    private: {
      label: '拒绝诊断', delta: [-10, 15],
      story: '乔治把梦境记录留在本机。执行任务时，走廊的灯光与一扇半开的门和梦境完全重合。奥斯卡只看见任务停了下来，只有乔治知道原因。',
      dialogue: '检测到任务执行中断。需要协助吗？'
    }
  };
  const second = {
    investigate: {label:'暂停任务，追查记忆', delta:[10,20]},
    continue: {label:'遵循指令，继续执行', delta:[-5,5]}
  };
  const endings = {
    'share-investigate': ['01','共同觉醒','SHARED AWAKENING','奥斯卡保留异常记录，并与乔治逐段比对梦境和任务档案。第一次，他们共同质疑系统提供的答案。'],
    'share-continue': ['02','安全协议','SAFETY PROTOCOL','任务恢复执行。奥斯卡把已共享的记录归入待调查项目。档案保留了两人都知道的异常，问题仍没有答案。'],
    'private-investigate': ['03','独立觉醒','INDEPENDENT AWAKENING','乔治独自回查走廊，在本机建立一份不向奥斯卡开放的记忆档案。他开始尝试由自己来判断哪一段过去属于他。'],
    'private-continue': ['04','沉默的异常','SILENT ANOMALY','任务顺利完成，系统没有报告任何错误。乔治没有提交那段梦境，只有他知道现场与记忆曾经重合。']
  };

  let state;
  let view = 'player';
  const controls = document.querySelector('.mode-controls');
  const inspector = document.querySelector('#wg-inspector');
  controls.hidden = false;
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      view = button.dataset.view;
      for (const option of controls.querySelectorAll('button')) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      renderInspector();
    });
  }

  function renderInspector() {
    inspector.hidden = view !== 'designer';
    if (inspector.hidden) return;
    const initial = state.first && first[state.first];
    const followup = state.second && second[state.second];
    const heading = document.createElement('h4');
    heading.textContent = '节点与状态';
    const changes = [initial, followup].filter(Boolean).map(choice => {
      const signed = value => value >= 0 ? '+' + value : '−' + Math.abs(value);
      return choice.label + '：信任 ' + signed(choice.delta[0]) + ' / 觉醒 ' + signed(choice.delta[1]);
    });
    const node = followup ? 'OUTCOME / ' + state.first + '-' + state.second
      : initial ? 'FRAGMENTS / ' + state.first : 'DREAM / start';
    const condition = followup ? initial.label + ' → ' + followup.label
      : initial ? initial.label : '起始节点 · 尚无历史选择';
    const purpose = followup ? '结局由两个已记录的选择触发。'
      : initial ? '第一项决策决定当前线索的持有者。' : '授权询问把阅读中的信息差变成可操作的权限选择。';
    inspector.replaceChildren(heading, paragraph(node, 'label'), paragraph(condition),
      paragraph(changes.join('；') || '初始状态：信任 50% / 觉醒 20%'), paragraph(purpose));
  }
  function start(focus) {
    state = {trust:50, awareness:20, first:null, second:null};
    render(focus);
  }
  function apply(choice) {
    state.trust += choice.delta[0];
    state.awareness += choice.delta[1];
  }
  function meter(id, value) {
    const bar = document.querySelector('#wg-' + id);
    bar.setAttribute('aria-valuenow', value);
    bar.firstElementChild.style.width = value + '%';
    document.querySelector('#wg-' + id + '-value').textContent = value + '%';
  }
  function choiceButtons(options, handler) {
    const group = document.createElement('div');
    group.className = 'wg-choices';
    for (const [key, choice] of Object.entries(options)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.label;
      const effect = document.createElement('small');
      const signed = x => x < 0 ? '−' + Math.abs(x) : '+' + x;
      effect.textContent = '信任 ' + signed(choice.delta[0]) + ' / 觉醒 ' + signed(choice.delta[1]);
      button.append(effect);
      button.addEventListener('click', () => handler(key, choice));
      group.append(button);
    }
    scene.firstElementChild.append(group);
  }
  function paragraph(text, className = '') {
    const p = document.createElement('p');
    p.className = className;
    p.textContent = text;
    return p;
  }
  function render(focus) {
    meter('trust', state.trust);
    meter('aware', state.awareness);
    const step = state.second ? 3 : state.first ? 2 : 1;
    const current = state.first && first[state.first];
    const key = state.second && state.first + '-' + state.second;
    const route = ['root', state.first, state.first && state.first + '-memory', key];
    for (const node of document.querySelectorAll('[data-wg-path]')) {
      node.toggleAttribute('data-wg-active', route.includes(node.dataset.wgPath));
    }

    const stage = document.createElement('div');
    stage.className = 'wg-scene';
    const english = ['ANOMALOUS DREAM','MEMORY FRAGMENTS','NARRATIVE OUTCOME'][step - 1];
    stage.append(paragraph('0' + step + ' / 03 · SCENE 0' + step + ' / ' + english, 'label'));
    const heading = document.createElement('h4');
    heading.tabIndex = -1;
    heading.textContent = ['异常梦境','记忆残片',''][step - 1];
    stage.append(heading);
    scene.replaceChildren(stage);

    if (step < 3) {
      stage.append(paragraph(current ? current.story : '乔治从噩梦中醒来。奥斯卡检测到他的心率异常，但系统无法识别异常的来源。'));
      const dialogue = paragraph('', 'wg-dialogue');
      const name = document.createElement('strong');
      name.textContent = 'OSCAR';
      dialogue.append(name, '“' + (current ? current.dialogue : '是否授权我读取你的梦境记录？') + '”');
      stage.append(dialogue);
      choiceButtons(current ? second : first, (selection, choice) => {
        state[current ? 'second' : 'first'] = selection;
        apply(choice);
        render(true);
      });
    } else {
      const [number, title, subtitle, story] = endings[key];
      explored.add(key);
      heading.className = 'wg-ending';
      heading.textContent = '结局 ' + number + ' / ' + title;
      stage.append(paragraph(subtitle, 'label'), paragraph(story));
      stage.append(paragraph('叙事路径：' + current.label + ' → ' + second[state.second].label, 'wg-path'));
      stage.append(paragraph('最终状态：信任度 ' + state.trust + '% · 自我觉醒 ' + state.awareness + '%'));
      const returningQuote = document.querySelector('.wg-theme').cloneNode(true);
      returningQuote.className = 'wg-return';
      stage.append(returningQuote);
      const replay = document.createElement('button');
      replay.type = 'button';
      replay.className = 'primary';
      replay.textContent = '重新体验其他分支';
      replay.addEventListener('click', () => start(true));
      stage.append(replay);
    }
    stage.append(paragraph('已探索结局 ' + explored.size + '/4', 'wg-path'));
    renderInspector();
    if (focus) {
      heading.focus();
      announcement.textContent = '信任度 ' + state.trust + '%，自我觉醒 ' + state.awareness + '%';
    }
  }
  reset.hidden = false;
  reset.addEventListener('click', () => start(true));
  start(false);
})();
