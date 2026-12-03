import type { SiteContent } from "./ru";
import { contactDetails, images, sections } from "../shared";
import type { Topic } from "../../services/inquiries";

const zh: SiteContent = {
  meta: {
    "title": "Commercial Resource — 生产项目交钥匙服务",
    "description": "生产项目交钥匙启动与扩产：从全球制造商处选型并供应工业设备，协助投产，并帮助企业争取政府资金支持。"
  },
  name: "Commercial Resource",
  tagline: "助您启动和发展生产的合作伙伴",
  ui: {
    getConsultation: "获取咨询",
    chooseEquipment: "设备选型",
    topicLabel: "您关注哪方面？",
    ratingLabels: ["请选择评分", "很差", "较差", "一般", "良好", "非常好"],
    discussSelection: "咨询设备选型",
    directions: "设备类别",
    processNote: "从构想分析\n到生产线运转",
    aboutCaption: "技术。测算。注重细节。",
    meet: "洽谈合作",
    leaveReview: "撰写评价",
    exampleReview: "评价示例",
    browserReview: "保存于本浏览器",
    reviewSaved: "评价已保存在本浏览器中。感谢您的反馈。",
    inquiryTitle: "请介绍您的需求",
    inquirySubtitle: "从最重要的内容开始",
    nameLabel: "您的姓名",
    contactLabel: "电话或电子邮箱",
    taskLabel: "需求说明",
    namePlaceholder: "我们该如何称呼您",
    contactPlaceholder: "方便的联系方式",
    taskPlaceholder: "您计划生产什么？需要哪类设备？",
    prepareInquiry: "生成咨询申请",
    inquiryPrepared: "已生成",
    sendInquiry: "提交咨询",
    inquirySent: "已提交",
    inquirySuccess: "感谢！您的咨询已提交，我们将在工作时间内与您联系。",
    inquirySendError: "提交失败，请重试，或通过电话或 WhatsApp 联系我们。",
    consentNote: "提交即表示您同意我们处理您的个人信息。",
    pending: "正在核对…",
    nameError: "请填写您的姓名。",
    contactError: "请填写有效的电话号码或电子邮箱。",
    taskError: "请说明您的需求，至少10个字符。",
    inquiryError: "无法生成咨询申请，请重试。",
    reviewTitle: "撰写评价",
    reviewIntroTitle: "您的体验\n帮助我们\n做得更好。",
    reviewIntroText: "欢迎分享您的合作体验，您的意见对我们很重要。",
    reviewNamePlaceholder: "姓名",
    companyLabel: "公司",
    optional: "选填",
    language: "网站语言",
    skipToContent: "跳至主要内容",
    homeAria: (name: string) => `${name}：返回首页`,
    reviewRatingAria: (rating: number) => `评分：${rating}分（满分5分）`,
    starAria: (rating: number, label: string) =>
      `${rating}分（满分5分）：${label}`,
    reviewStorageNote:
      "演示模式：评价仅保存在本浏览器中。",
    selectionAria: (title: string) =>
      `咨询设备选型：${title}`,
    phoneLabel: "电话",
    openNavigation: "打开导航",
    closeNavigation: "关闭导航",
    sectionsButton: "目录",
    mainNavigation: "主导航",
    ratingLabel: "您的评分",
    reviewLabel: "您的评价",
    reviewPlaceholder: "哪些方面让您满意？哪些方面可以改进？",
    saveReview: "保存",
    savingReview: "正在保存…",
    reviewSuccess: "已保存",
    ratingError: "请选择1至5分。",
    reviewError: "请填写评价内容。",
    closeReview: "关闭",
    reviewSavedButton: "评价已保存",
    enableDarkTheme: "切换到深色主题",
    enableLightTheme: "切换到浅色主题",
    storageError: "无法保存评价。请检查浏览器是否允许存储数据。",
  },
  navigation: [
    {
      "id": "top",
      "label": "首页"
    },
    {
      "id": "process",
      "label": "服务流程"
    },
    {
      "id": "expertise",
      "label": "专业能力"
    },
    {
      "id": "equipment",
      "label": "设备"
    },
    {
      "id": "grants",
      "label": "资金支持"
    },
    {
      "id": "projects",
      "label": "项目案例"
    },
    {
      "id": "contacts",
      "label": "联系我们"
    }
  ],
  sections,
  hero: {
    "eyebrow": "技术与咨询合作伙伴",
    "title": "交钥匙启动并扩展您的生产项目",
    "accent": "您的生产项目",
    "subtitle": "我们从全球制造商处选型并供应工业设备，协助企业投产，并帮助企业争取政府资金支持。",
    "image": images.hero,
    "imageAlt": "配有工业机器人和输送线的自动化生产线",
    "stageLabel": "示意图片",
    "chips": [
      "资金支持",
      "设备",
      "投产"
    ],
    "benefits": [
      {
        "title": "交钥匙服务",
        "text": "从构想分析到投产及后续支持"
      },
      {
        "title": "全球制造商",
        "text": "从不同国家选型设备"
      },
      {
        "title": "资金支持",
        "text": "协助申请政府扶持项目"
      },
      {
        "title": "一个合作伙伴",
        "text": "技术、供货与咨询一体化"
      }
    ]
  },
  equipment: {
    eyebrow: "设备类别",
    title: "每种生产\n都有专属方案。",
    description: "从单台机器到整条生产线，我们从您的需求出发，挑选合适的设备。",
    items: [
      {
        title: "包装生产",
        image: images.packaging,
        imageAlt: "配有薄膜卷和输送带的包装机",
        text: "用于包装制品生产、分装及包装工序的设备。",
        icon: "package",
        tag: "包装与分装",
      },
      {
        title: "食品生产",
        image: images.food,
        imageAlt: "配有不锈钢罐体的食品生产线",
        text: "用于原料加工和食品生产的解决方案。",
        icon: "wheat",
        tag: "加工与生产",
      },
      {
        title: "建筑材料",
        image: images.materials,
        imageAlt: "混凝土砌块成型压机",
        text: "用于生产建筑材料及建筑制品的设备。",
        icon: "blocks",
        tag: "材料与制品",
      },
      {
        title: "化工生产",
        image: images.chemical,
        imageAlt: "配有搅拌器和管道的化工反应釜",
        text: "结合产品特点和工艺流程进行设备选型。",
        icon: "flask",
        tag: "混合与加工",
      },
      {
        title: "其他领域",
        image: images.other,
        imageAlt: "数控加工中心旁的工业机器人",
        text: "请告诉我们您想生产什么，我们一起确定设备的筛选条件。",
        icon: "settings",
        tag: "按需选型",
      },
    ],
  },
  process: {
    "eyebrow": "企业全流程支持",
    "title": "从构想到自有生产线",
    "stageLabel": "阶段",
    "items": [
      {
        "label": "构想与市场",
        "title": "分析您的构想\n与市场。",
        "text": "明确您想生产什么、面向谁以及具备哪些条件。",
        "detail": "我们讨论产品、原料、产能和场地。即使只有一个构想，也可以从这里开始。"
      },
      {
        "label": "资金方案",
        "title": "筛选合适的\n资金项目。",
        "text": "了解哪些政府扶持措施可能适合您的项目。",
        "detail": "协助编写商业计划书和申请材料。是否批准由项目主办方决定，不保证通过。"
      },
      {
        "label": "设备选型",
        "title": "为您选型\n设备。",
        "text": "根据生产需求，比较不同国家制造商的方案。",
        "detail": "讨论技术参数、配置和自动化方案。"
      },
      {
        "label": "国际供货",
        "title": "安排\n国际供货。",
        "text": "商定设备运抵您现场的条件和流程。",
        "detail": "每个项目单独确定周期和条款，并在供货前确认。"
      },
      {
        "label": "安装与投产",
        "title": "协助设备安装\n与投产。",
        "text": "帮助您从设备到货走到生产线运转。",
        "detail": "安装与调试的工作范围按项目另行商定。"
      },
      {
        "label": "后续支持",
        "title": "投产之后\n继续同行。",
        "text": "讨论生产运行、改造升级和扩产问题。",
        "detail": "当需要扩大规模时，我们协助规划下一阶段。"
      }
    ]
  },
  expertise: {
    "eyebrow": "专业能力",
    "title": "不止设备，覆盖生产全流程",
    "text": "我们专注于启动和发展生产型企业所需的各个领域。",
    "teamBadge": "自有团队",
    "teamItems": [
      { "title": "土方工程", "text": "由自有土方工程专家为生产项目平整和准备场地。" },
      { "title": "建筑施工", "text": "由自有团队建设并准备设备安装所需的设施。" }
    ],
    "items": [
      {
        "title": "自动化与技术改造",
        "text": "寻找升级现有工艺、提高自动化水平的途径。"
      },
      {
        "title": "技术咨询",
        "text": "分析工艺技术、流程要求和未来生产线参数。"
      }
    ]
  },
  funding: {
    "eyebrow": "政府企业扶持",
    "title": "补贴、资助与优惠融资",
    "text": "帮助企业了解扶持措施，并做好项目申报准备。",
    "items": [
      {
        "title": "项目筛选",
        "text": "根据您的项目筛选政府资金扶持计划。"
      },
      {
        "title": "补贴与资助",
        "text": "协助申请补贴和资助。"
      },
      {
        "title": "优惠融资",
        "text": "协助争取优惠融资。"
      },
      {
        "title": "商业计划与投资项目",
        "text": "编制商业计划书和投资项目方案。"
      },
      {
        "title": "政策咨询",
        "text": "提供政府扶持措施方面的咨询。"
      },
      {
        "title": "申请辅导",
        "text": "协助企业家提交申请。"
      }
    ],
    "note": "参与条件因项目而异。是否给予支持由主办方决定，不保证通过。",
    "button": "了解可申请的项目"
  },
  projects: {
    eyebrow: "已实施项目",
    title: "现场设备",
    text: "我们参与过的真实设备项目，每个项目的详情可在咨询时介绍。",
    industryLabel: "所属行业",
    equipmentLabel: "设备",
    items: [
      { title: "桩生产", industry: "建筑、预制混凝土", equipment: "配有龙门机的桩成型生产线", image: images.projectPiles, imageAlt: "配有桩模具和龙门机的生产车间" },
      { title: "混凝土搅拌站", industry: "建筑", equipment: "产能 120 m³/h 的混凝土搅拌站", image: images.projectConcrete, imageAlt: "施工现场带两个筒仓的混凝土搅拌站" },
      { title: "桩钢筋笼", industry: "建筑、预制混凝土", equipment: "钢筋笼滚焊机", image: images.projectCages, imageAlt: "钢筋笼滚焊机特写" },
    ],
    button: "咨询您的项目",
  },
  trust: {
    "eyebrow": "为何值得信赖",
    "title": "用事实介绍公司",
    "text": "本栏目用于展示经确认的公司数据。数字和名称将在核实后公布。",
    "badge": "数据待补充",
    "numbers": [
      "已实施项目",
      "年行业经验",
      "供货国家",
      "涉及行业"
    ],
    "blocks": [
      {
        "title": "供货地域",
        "text": "设备的来源国家和交付国家。"
      },
      {
        "title": "合作伙伴与制造商",
        "text": "已确认合作关系的企业。"
      },
      {
        "title": "客户",
        "text": "同意公开名称的企业。"
      },
      {
        "title": "专家团队",
        "text": "团队成员及其职责与经验。"
      }
    ]
  },
  leads: {
    eyebrow: "从哪里开始",
    title: "选择您的需求",
    items: [
      { topic: "consultation" as Topic, title: "免费咨询", text: "沟通您的构想，建议从哪里着手。", button: "获取免费咨询" },
      { topic: "launchCost" as Topic, title: "投产成本", text: "收集测算您生产项目所需的基础信息。", button: "测算投产成本" },
      { topic: "equipment" as Topic, title: "设备", text: "根据您的产品选型工业设备。", button: "设备选型" },
      { topic: "funding" as Topic, title: "资金支持", text: "介绍可申请的政府扶持项目。", button: "了解扶持项目" },
      { topic: "investment" as Topic, title: "投资项目", text: "讨论项目、商业计划和后续步骤。", button: "洽谈项目" },
    ],
    whatsapp: "通过 WhatsApp 联系",
    whatsappPending: "WhatsApp：号码待添加",
  },
  about: {
    "eyebrow": "关于我们",
    "title": "您发展生产的\n合作伙伴。",
    "text": "我们从事工业设备的国际选型与供应，合作对象来自不同国家的制造商，并支持企业投产、技术改造和扩产。",
    "second": "我们希望您得到的不只是一台设备，而是一条通向生产运转的清晰路径：包括技术、资金与支持。",
    "image": images.about,
    "imageAlt": "配有自动化生产线的现代化生产车间"
  },
  reviews: {
    eyebrow: "客户反馈",
    title: "客户评价",
    text: "本栏目用于分享合作感受。目前展示的是版式示例，您可以在本浏览器中添加自己的评价。",
    demoNote: "演示模式：评价仅保存在本浏览器中",
    seeds: [
      {
        id: "example-1",
        name: "客户姓名",
        company: "客户公司",
        rating: 5,
        text: "此处将显示有关设备选型以及与团队合作的评价。",
        example: true,
      },
      {
        id: "example-2",
        name: "客户姓名",
        company: "生产企业",
        rating: 5,
        text: "您可以在此介绍自己的项目、合作过程，以及让您觉得特别有帮助的地方。",
        example: true,
      },
    ],
  },
  faq: {
    eyebrow: "常见问题",
    title: "要点解答。",
    previous: "上一个问题",
    next: "下一个问题",
    chooseQuestion: "选择问题",
    carousel: "轮播",
    slide: "幻灯片",
    slideAria: (index: number, count: number) => `第${index}项，共${count}项`,
    questionAria: (index: number, question: string) =>
      `问题${index}：${question}`,
    announcement: (index: number, count: number, text: string) =>
      `第${index}个问题，共${count}个。${text}`,
    items: [
      {
        topic: "设备选型",
        question: "设备选型从哪里开始？",
        questionLines: ["设备选型", "从哪里开始？"],
        answer:
          "我们会先了解您的产品、工艺要求和现有条件。\n\n最好能提前明确原料、目标产能和场地参数。如果暂时没有这些信息，我们可以从您的构想开始。",
      },
      {
        topic: "从构想到生产",
        question: "只有一个生产构想，可以咨询吗？",
        questionLines: ["只有一个生产构想，", "可以咨询吗？"],
        answer:
          "可以。请告诉我们您想生产什么产品。\n\n我们一起确定基本参数，并探讨设备选型方向。",
      },
      {
        topic: "费用与周期",
        question: "供货费用和周期取决于哪些因素？",
        questionLines: ["供货费用和周期", "取决于哪些因素？"],
        answer:
          "取决于设备类型、配置、制造商的生产排期以及商定的供货条件。\n\n具体条件将在明确您的需求后确定。",
      },
      {
        topic: "资助申请准备",
        question: "做好申请准备就一定能获得资助吗？",
        questionLines: ["做好申请准备", "就一定能获得资助吗？"],
        answer:
          "项目准备工作并不保证申请获批。\n\n申请要求和评选程序因资助计划而异，是否给予支持由计划组织方决定。",
      },
      {
        topic: "首次咨询",
        question: "首次咨询需要提供哪些信息？",
        questionLines: ["首次咨询需要", "提供哪些信息？"],
        answer:
          "您的姓名、方便的联系方式以及需求简介。\n\n如果您已有技术要求文件（技术规格书），请告知我们，相关资料可以另行沟通。",
      },
    ],
  },
  contacts: {
    waveTitle: "聊聊您的生产项目",
    eyebrow: "从沟通开始",
    title: "您想\n生产什么？",
    text: "请介绍您的构想或需求，我们一起确定从哪里着手。",
    ...contactDetails,
    placeholder: "联系方式待添加",
    demoNote: "演示表单，数据不会发送给公司。",
    success:
      "咨询申请已在演示模式下生成。信息已通过校验，但并未发送：接收咨询申请的服务尚未接入。",
  },
  footer: {
    description: "生产项目的启动、改造与扩产：设备、技术与资金支持。",
    legal: "公司注册信息预留位置",
    copyright: "初步模板",
  },
};

export default zh;
