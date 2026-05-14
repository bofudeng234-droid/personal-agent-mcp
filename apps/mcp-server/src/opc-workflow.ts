import type { OpcVideoWorkflowInput } from "@personal-agent/schemas";

const STYLE_LABELS: Record<OpcVideoWorkflowInput["contentStyle"], string> = {
  expert: "expert explanation",
  founder_diary: "founder diary",
  case_study: "case study",
  tutorial: "tutorial",
  behind_the_scenes: "behind-the-scenes",
  comparison: "comparison",
  customer_faq: "customer FAQ"
};

const GOAL_LABELS: Record<OpcVideoWorkflowInput["mainGoal"], string> = {
  exposure: "exposure",
  leads: "lead generation",
  trust: "trust building",
  recruitment: "recruitment",
  sales: "sales conversion",
  investor_attention: "investor attention"
};

export function generateOpcVideoWorkflow(input: OpcVideoWorkflowInput) {
  const idea = input.idea ?? input.accountSnapshot?.bio ?? "the provided Douyin account direction";
  const offer = input.offer ?? idea;
  const style = STYLE_LABELS[input.contentStyle];
  const goal = GOAL_LABELS[input.mainGoal];
  const profileSignal = input.douyinProfileUrl
    ? `The workflow should use this Douyin profile as a positioning signal: ${input.douyinProfileUrl}.`
    : "No Douyin profile URL was provided.";

  const snapshotTopics = input.accountSnapshot?.recentTopics ?? [];
  const commentQuestions = input.accountSnapshot?.commonCommentQuestions ?? [];

  const contentColumns = [
    "OPC startup mistakes",
    "Customer problem diagnosis",
    "Finance, tax, cost, and compliance workflow",
    "Agent building process",
    "Douyin content experiment review"
  ];

  const first30Days = [
    {
      week: 1,
      theme: "Positioning and trust building",
      goal: "Clarify the target customer, account positioning, and repeatable content columns.",
      videos: [
        `Why ${input.targetCustomer} should care about ${idea}`,
        `A common mistake ${input.targetCustomer} makes before starting`,
        `How ${offer} works in one simple example`
      ]
    },
    {
      week: 2,
      theme: "Problem education and case breakdown",
      goal: "Use real questions and scenarios to test which pain points create engagement.",
      videos: [
        `Cost, risk, and time: what beginners should prepare`,
        `A customer FAQ about ${offer}`,
        `One before-after case for an OPC workflow`
      ]
    },
    {
      week: 3,
      theme: "Workflow demonstration and lead capture",
      goal: "Show the actual operating workflow and guide interested users toward a consultation path.",
      videos: [
        `Behind the scenes: building this OPC workflow`,
        `How the agent turns voice notes into shooting tasks`,
        `What to do next if you want to try this idea`
      ]
    },
    {
      week: 4,
      theme: "Review and iteration",
      goal: "Review public account signals, comments, and manual metrics, then generate the next month plan.",
      videos: [
        `What the first month of content taught us`,
        `Which content column should be kept or removed`,
        `Next month's OPC workflow experiment`
      ]
    }
  ];

  return {
    accountDiagnosis: {
      douyinProfileUrl: input.douyinProfileUrl,
      profileSignal,
      nickname: input.accountSnapshot?.nickname,
      bio: input.accountSnapshot?.bio,
      observedStyle: input.accountSnapshot?.observedContentStyle,
      recentTopicSignals: snapshotTopics,
      commentQuestionSignals: commentQuestions,
      diagnosis:
        input.douyinProfileUrl || input.accountSnapshot
          ? "Use the public account signals to infer positioning, audience intent, content gaps, and next experiments. Do not depend on private or restricted data."
          : "No account signal was provided, so the workflow is generated from the business idea and target customer."
    },
    positioning: {
      idea,
      targetCustomer: input.targetCustomer,
      offer,
      stage: input.stage,
      mainGoal: goal,
      summary: `Build an OPC workflow around "${idea}" for ${input.targetCustomer}, using ${style} short videos to create ${goal}.`
    },
    contentColumns,
    weeklyOperatingLoop: [
      "Monday: collect the business progress, account signals, and open questions from last week.",
      "Tuesday: generate 3-5 shooting scripts, hooks, and shot lists.",
      "Wednesday to Thursday: guide the user to record source footage by voice or checklist.",
      "Friday: generate edit decision list, subtitles, titles, cover text, and publishing copy.",
      "Weekend: record views, completion rate, comments, profile visits, private messages, and leads.",
      "Next Monday: update customer memory, content columns, and next week's plan."
    ],
    first30DayPlan: first30Days,
    reusableVideoProductionUnit: {
      shootingChecklist: [
        "Record a 3-5 second opening line.",
        "Capture 2-3 supporting shots, screenshots, product views, or screen recordings.",
        "Record one concrete example.",
        "End with one clear next step."
      ],
      shotList: [
        "Face-to-camera opening",
        "Screen/product/process detail",
        "Example or before-after explanation",
        "Closing call-to-action"
      ],
      editingPlan: [
        "Cut pauses and repeated phrases.",
        "Put the strongest sentence in the first 3 seconds.",
        "Add subtitles for every spoken line.",
        "Use 3-5 short sections with clear visual changes.",
        "End with a question or next action."
      ]
    },
    iterationMetrics: [
      "3-second hold rate",
      "completion rate",
      "comments with real questions",
      "profile visits",
      "private messages or leads",
      "which topic produced the clearest next task"
    ],
    agentFollowUpTasks: [
      "Maintain the customer's OPC memory and account positioning.",
      "Ask the user what footage was recorded.",
      "Turn footage notes into an edit decision list.",
      "Draft subtitles and publishing copy.",
      "Collect manual performance metrics after publishing.",
      "Extract the next content problem from comments and private messages.",
      "Suggest the next workflow change."
    ],
    longTermServiceRoadmap: [
      "Month 1: run the positioning, content, shooting, editing, publishing, and review loop.",
      "Month 2: build a customer-specific content asset library and high-frequency question bank.",
      "Month 3: form a repeatable OPC traffic and service SOP, then connect more business tools.",
      "Long term: keep updating the personal agent memory so video becomes part of the operating system."
    ],
    boundary:
      "This workflow does not guarantee traffic or business results. Finance, tax, legal, customs, and compliance topics require professional review."
  };
}
