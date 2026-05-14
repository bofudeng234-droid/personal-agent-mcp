const chatMessages = document.querySelector("#chatMessages");
const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const result = document.querySelector("#result");
const emptyState = document.querySelector("#emptyState");
const sampleButton = document.querySelector("#sampleButton");
const copyButton = document.querySelector("#copyButton");
const voiceButton = document.querySelector("#voiceButton");
const generateButton = document.querySelector("#generateButton");
const imageInput = document.querySelector("#imageInput");
const llmEndpoint = document.querySelector("#llmEndpoint");
const llmModel = document.querySelector("#llmModel");
const shell = document.querySelector(".shell");
const summaryTarget = document.querySelector("#summaryTarget");
const summaryIdea = document.querySelector("#summaryIdea");
const summaryDouyin = document.querySelector("#summaryDouyin");
const summaryGoal = document.querySelector("#summaryGoal");

const state = {
  idea: "",
  douyinProfileUrl: "",
  targetCustomer: "",
  offer: "",
  stage: "validation",
  accountSignals: [],
  contentStyle: "case_study",
  mainGoal: "leads",
  imageNames: [],
  messages: []
};

const sampleMessages = [
  "我想服务有技能但是不知道怎么搭建一人公司的个人创业者。",
  "我的业务想法是：用 Agent 帮客户从一个 idea 跑通 OPC，一人公司搭建、财税合规、成本预算、报关咨询和抖音内容获客都能串起来。",
  "抖音主页是 https://www.douyin.com/user/example-opc ，账号现在内容比较散，讲过创业想法、财税避坑、AI 工具，但没有形成稳定栏目。",
  "我希望长期帮客户服务，不只是给 7 天计划，而是每周根据账号反馈继续迭代。"
];

const prompts = [
  "先告诉我：你想帮哪类人或哪类公司？",
  "再补一句：你想提供什么产品或服务？",
  "如果有抖音主页，可以把链接和你观察到的问题发给我。",
  "最后说一下：你希望通过内容获得曝光、线索、信任还是销售转化？"
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatInline(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function formatAgentReply(text) {
  const normalized = String(text || "")
    .replace(/\r/g, "")
    .replace(/\*\*([^*]+)\*\*\s*/g, "\n\n## $1\n")
    .trim();
  const lines = normalized.split("\n");
  const sections = [];
  let current = { title: "回复", lines: [] };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("## ")) {
      if (current.lines.length) sections.push(current);
      current = { title: trimmed.replace(/^##\s+/, ""), lines: [] };
      return;
    }
    current.lines.push(trimmed);
  });

  if (current.lines.length) sections.push(current);

  return `<div class="agent-card">${sections
    .map((section) => {
      const blocks = [];
      let listItems = [];
      let orderedItems = [];

      function flushLists() {
        if (listItems.length) {
          blocks.push(`<ul>${listItems.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ul>`);
          listItems = [];
        }
        if (orderedItems.length) {
          blocks.push(`<ol>${orderedItems.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ol>`);
          orderedItems = [];
        }
      }

      section.lines.forEach((line) => {
        const bullet = line.match(/^[-•]\s+(.+)/);
        const ordered = line.match(/^\d+[.、]\s+(.+)/);
        if (bullet) {
          orderedItems = [];
          listItems.push(bullet[1]);
          return;
        }
        if (ordered) {
          listItems = [];
          orderedItems.push(ordered[1]);
          return;
        }
        flushLists();
        blocks.push(`<p>${formatInline(line.replace(/^>\s?/, ""))}</p>`);
      });
      flushLists();

      return `
        <section class="agent-section">
          <h3>${escapeHtml(section.title)}</h3>
          ${blocks.join("")}
        </section>
      `;
    })
    .join("")}</div>`;
}

function renderAnalysisTrail(steps) {
  const node = document.createElement("article");
  node.className = "message agent";
  node.innerHTML = `
    <div class="analysis-trail">
      ${steps.map((step) => `<span>${escapeHtml(step)}</span>`).join("")}
    </div>
  `;
  chatMessages.appendChild(node);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return node;
}

async function streamMessage(node, text) {
  const bubble = node.querySelector(".bubble");
  const safeText = String(text || "");
  let cursor = "";
  for (const char of safeText) {
    cursor += char;
    bubble.textContent = cursor;
    chatMessages.scrollTop = chatMessages.scrollHeight;
    await new Promise((resolve) => window.setTimeout(resolve, 8));
  }
  bubble.innerHTML = formatAgentReply(safeText);
}

function addMessage(role, text, options = {}) {
  state.messages.push({ role, text });
  const node = document.createElement("article");
  node.className = `message ${role}`;
  const content = role === "agent" && !options.raw ? formatAgentReply(text) : escapeHtml(text);
  node.innerHTML = `<div class="bubble">${content}</div>`;
  chatMessages.appendChild(node);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  if (options.stream) {
    streamMessage(node, text);
  }
  return node;
}

function extractSignals(text) {
  const urlMatch = text.match(/https?:\/\/[^\s，。]+/i);
  if (urlMatch) state.douyinProfileUrl = urlMatch[0];

  if (/目标客户|服务|帮.*人|客户|创业者|公司/.test(text)) {
    const cleaned = text.replace(/我的目标客户是|目标客户是|我想服务|服务/g, "").trim();
    if (cleaned.length > 4) state.targetCustomer = cleaned.slice(0, 90);
  }

  if (/想法|idea|业务|产品|服务|做的是|提供/.test(text)) {
    state.idea = text.slice(0, 180);
  }

  if (/主页|抖音|账号|内容|评论|视频|粉丝|播放/.test(text)) {
    state.accountSignals.push(text.slice(0, 180));
  }

  if (/曝光/.test(text)) state.mainGoal = "exposure";
  if (/线索|私信|获客/.test(text)) state.mainGoal = "leads";
  if (/信任|背书/.test(text)) state.mainGoal = "trust";
  if (/销售|转化|成交/.test(text)) state.mainGoal = "sales";

  if (/已经运营/.test(text)) state.stage = "operating";
  if (/已经卖|开始销售|有客户/.test(text)) state.stage = "selling";
  if (/验证|测试/.test(text)) state.stage = "validation";
  if (/只有想法|刚开始/.test(text)) state.stage = "idea";

  if (!state.offer && state.idea) {
    state.offer = state.idea.replace(/^我的业务想法是[:：]?/, "").slice(0, 120);
  }
}

function nextAgentReply() {
  const missing = [];
  if (!state.targetCustomer) missing.push(prompts[0]);
  if (!state.idea && !state.offer) missing.push(prompts[1]);
  if (!state.douyinProfileUrl && state.accountSignals.length === 0) missing.push(prompts[2]);
  if (!state.mainGoal) missing.push(prompts[3]);

  if (missing.length > 0) {
    return `${missing[0]}你也可以直接语音说一大段，我会自动拆成业务、账号、客户和内容信号。`;
  }

  return "信号已经够生成第一版长期服务方案了。我会把它组织成：账号诊断、OPC 定位、内容栏目、前 30 天计划、每周迭代机制和 Agent 后续任务。";
}

function goalLabel(goal) {
  return {
    exposure: "曝光",
    leads: "获客线索",
    trust: "建立信任",
    recruitment: "招募",
    sales: "销售转化",
    investor_attention: "投资人关注"
  }[goal];
}

function stageLabel(stage) {
  return {
    idea: "只有想法",
    validation: "正在验证",
    selling: "已经销售",
    operating: "已经运营"
  }[stage];
}

function generateWorkflow() {
  const target = state.targetCustomer || "想做一人公司的个人创业者";
  const idea =
    state.idea ||
    "用 Agent 帮一人公司把业务想法、财税合规、成本预算、短视频内容和客户线索串成一个工作流";
  const offer = state.offer || "OPC Agent 工作流搭建服务";
  const accountSource = state.douyinProfileUrl || "暂未提供主页链接";
  const columns = [
    "一人公司启动避坑",
    "真实客户问题拆解",
    "财税/成本/合规工作流",
    "Agent 搭建过程记录",
    "抖音获客实验复盘"
  ];

  const first30Days = Array.from({ length: 4 }, (_, weekIndex) => {
    const week = weekIndex + 1;
    return {
      week,
      theme: [
        "定位和信任建立",
        "问题教育和案例拆解",
        "流程展示和服务转化",
        "数据复盘和栏目迭代"
      ][weekIndex],
      output: [
        "完成账号定位、3 个固定栏目、第一批评论问题收集",
        "围绕高频问题发布教程和避坑内容，验证用户关注点",
        "展示完整 OPC 工作流，把内容引向咨询或表单线索",
        "根据数据筛选有效栏目，生成下一月内容策略"
      ][weekIndex],
      videos: [
        `${target}开始 OPC 前最该想清楚的 3 件事`,
        `一人公司为什么不能只靠灵感，要靠工作流`,
        `${offer}到底帮你省掉哪些试错成本`,
        `评论区问题复盘：下一周我们该拍什么`
      ]
    };
  });

  return {
    diagnosis: {
      source: accountSource,
      stage: stageLabel(state.stage),
      accountSignals: state.accountSignals.length ? state.accountSignals : ["账号信号待补充，可先按业务想法生成初版。"],
      imageNames: state.imageNames,
      summary:
        "这个客户不应该只拿一次性 7 天选题，而应该进入一个长期 Agent 服务：每周收集业务进展和内容反馈，再自动更新拍摄、剪辑和运营任务。"
    },
    positioning: {
      target,
      idea,
      offer,
      goal: goalLabel(state.mainGoal),
      promise:
        "把一人公司的业务推进过程变成可持续短视频内容，同时把视频反馈重新写回业务工作流。"
    },
    columns,
    first30Days,
    weeklyLoop: [
      "周一：Agent 读取上周数据和客户业务进展，生成本周主题。",
      "周二：生成 3-5 条拍摄脚本和镜头清单。",
      "周三到周四：客户按语音指令或清单拍摄素材。",
      "周五：Agent 生成剪辑决策清单、字幕、标题和发布文案。",
      "周末：记录播放、完播、评论、私信和转化线索。",
      "下周一：Agent 根据反馈更新选题、栏目和服务路径。"
    ],
    agentTasks: [
      "维护客户画像和账号定位记忆。",
      "把语音输入整理成可执行拍摄任务。",
      "从评论和数据里提取下一轮内容问题。",
      "生成剪辑方案、字幕、标题、封面文案和发布检查表。",
      "对接财税/公司注册/报关等专业服务时，先生成摘要，再交给人工审核。"
    ],
    longTermService: [
      "第 1 月：跑通定位、栏目、拍摄、剪辑、发布、复盘闭环。",
      "第 2 月：根据数据沉淀客户专属内容资产库和高频问题库。",
      "第 3 月：形成可复制的 OPC 获客 SOP，并接入更多业务工具。",
      "长期：Agent 持续理解客户业务变化，让视频成为工作流的一部分。"
    ],
    boundary:
      "不承诺流量、粉丝、成交或收入结果；财税、法律、报关、合规等专业内容必须人工审核。"
  };
}

function listItems(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderWorkflow() {
  const workflow = generateWorkflow();
  emptyState.hidden = true;
  result.hidden = false;
  result.innerHTML = `
    <div class="summary-band">
      <h3>${escapeHtml(workflow.positioning.offer)}</h3>
      <p>${escapeHtml(workflow.positioning.promise)}</p>
      <div class="tag-row">
        <span class="tag">${escapeHtml(workflow.diagnosis.stage)}</span>
        <span class="tag">${escapeHtml(workflow.positioning.goal)}</span>
        <span class="tag">长期服务</span>
      </div>
    </div>

    <div class="section">
      <h3>账号与客户诊断</h3>
      <ul class="meta-list">
        <li><strong>抖音主页：</strong>${escapeHtml(workflow.diagnosis.source)}</li>
        <li><strong>目标客户：</strong>${escapeHtml(workflow.positioning.target)}</li>
        <li><strong>判断：</strong>${escapeHtml(workflow.diagnosis.summary)}</li>
      </ul>
      <div class="tag-row">
        ${workflow.diagnosis.accountSignals.map((signal) => `<span class="tag">${escapeHtml(signal)}</span>`).join("")}
        ${workflow.diagnosis.imageNames.map((name) => `<span class="tag">截图：${escapeHtml(name)}</span>`).join("")}
      </div>
    </div>

    <div class="section">
      <h3>长期内容栏目</h3>
      <div class="tag-row">${workflow.columns.map((column) => `<span class="tag">${escapeHtml(column)}</span>`).join("")}</div>
    </div>

    <div class="section">
      <h3>前 30 天服务计划</h3>
      <div class="day-grid">
        ${workflow.first30Days
          .map(
            (week) => `
              <article class="day-card">
                <h4>第 ${week.week} 周：${escapeHtml(week.theme)}</h4>
                <p>${escapeHtml(week.output)}</p>
                <ul class="compact-list">${listItems(week.videos)}</ul>
              </article>
            `
          )
          .join("")}
      </div>
    </div>

    <div class="section">
      <h3>每周迭代闭环</h3>
      <ul class="compact-list">${listItems(workflow.weeklyLoop)}</ul>
    </div>

    <div class="section">
      <h3>Agent 长期任务</h3>
      <ul class="compact-list">${listItems(workflow.agentTasks)}</ul>
    </div>

    <div class="section">
      <h3>长期服务路线</h3>
      <ul class="compact-list">${listItems(workflow.longTermService)}</ul>
    </div>

    <p class="boundary">${escapeHtml(workflow.boundary)}</p>
  `;
}

function renderSignalSummary() {
  summaryTarget.textContent = state.targetCustomer || "等待输入";
  summaryIdea.textContent = state.idea || state.offer || "等待输入";
  summaryDouyin.textContent =
    state.douyinProfileUrl ||
    (state.imageNames.length ? `${state.imageNames.length} 张截图已加入` : "等待链接或截图");
  summaryGoal.textContent = goalLabel(state.mainGoal) || "获客线索";
}

function activateWorkspace() {
  shell.classList.add("is-active");
}

async function submitUserMessage(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  activateWorkspace();
  addMessage("user", trimmed);
  extractSignals(trimmed);
  renderSignalSummary();
  renderWorkflow();
  renderAnalysisTrail(["提取客户画像和业务信号", "识别抖音账号与内容缺口", "更新长期视频工作流"]);
  await enhanceWithLocalLlm(nextAgentReply());
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await submitUserMessage(messageInput.value);
  messageInput.value = "";
});

sampleButton.addEventListener("click", () => {
  sampleMessages.forEach((message, index) => {
    window.setTimeout(() => submitUserMessage(message), index * 140);
  });
});

generateButton.addEventListener("click", () => {
  activateWorkspace();
  renderAnalysisTrail(["整理当前对话信号", "生成长期服务方案", "调用本地 30B 模型增强表达"]);
  renderWorkflow();
  renderSignalSummary();
  enhanceWithLocalLlm("我已根据当前信号生成长期服务方案。");
});

copyButton.addEventListener("click", async () => {
  const text = result.innerText.trim();
  if (!text) return;
  await navigator.clipboard.writeText(text);
  copyButton.textContent = "已复制";
  window.setTimeout(() => {
    copyButton.textContent = "复制结果";
  }, 1400);
});

imageInput.addEventListener("change", () => {
  const files = Array.from(imageInput.files || []);
  state.imageNames = files.map((file) => file.name);
  if (files.length > 0) {
    addMessage("user", `我上传了 ${files.length} 张账号截图：${state.imageNames.join("、")}`);
    addMessage("agent", "截图已加入账号信号。当前静态 demo 先记录图片名称；接入本地 VLM 后，可以自动识别主页简介、封面风格、视频主题和评论截图。");
    renderWorkflow();
    renderSignalSummary();
  }
});

function setupVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceButton.disabled = true;
    voiceButton.textContent = "浏览器不支持语音";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "zh-CN";
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.addEventListener("start", () => {
    voiceButton.textContent = "正在听...";
  });

  recognition.addEventListener("result", (event) => {
    const text = Array.from(event.results)
      .map((resultItem) => resultItem[0].transcript)
      .join("");
    messageInput.value = text;
  });

  recognition.addEventListener("end", () => {
    voiceButton.textContent = "开始语音";
    if (messageInput.value.trim()) {
      submitUserMessage(messageInput.value);
      messageInput.value = "";
    }
  });

  voiceButton.addEventListener("click", () => recognition.start());
}

async function enhanceWithLocalLlm(fallbackReply) {
  if (window.location.protocol === "file:") {
    addMessage("agent", fallbackReply || "当前是 file 页面，无法调用 /api/agent-chat。可以在项目目录运行 npm run dev:web，然后打开 http://localhost:8787 使用本地 LLM 代理。", {
      stream: true
    });
    return;
  }

  try {
    const response = await fetch("/api/agent-chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        state,
        messages: state.messages,
        draftWorkflow: generateWorkflow(),
        localModel: llmModel.value.trim(),
        localEndpoint: llmEndpoint.value.trim()
      })
    });
    const data = await response.json();
    addMessage("agent", data.reply || fallbackReply || "本地 LLM 没有返回内容。", { stream: true });
  } catch (error) {
    addMessage("agent", fallbackReply || `本地 LLM 代理暂时不可用：${error instanceof Error ? error.message : String(error)}`, {
      stream: true
    });
  }
}

setupVoiceInput();
renderSignalSummary();
