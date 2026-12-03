import type { SiteContent } from "./ru";
import { contactDetails, images, sections } from "../shared";
import type { Topic } from "../../services/inquiries";

const en: SiteContent = {
  meta: {
    "title": "Commercial Resource — turnkey manufacturing launch",
    "description": "Turnkey launch and scaling of manufacturing businesses: industrial equipment sourcing and supply from global manufacturers, launch support and help securing government funding."
  },
  name: "Commercial Resource",
  tagline: "Your partner for launching and growing production",
  ui: {
    getConsultation: "Get a consultation",
    chooseEquipment: "Find equipment",
    topicLabel: "What are you interested in?",
    ratingLabels: [
      "Select a rating",
      "Very poor",
      "Poor",
      "Fair",
      "Good",
      "Excellent",
    ],
    discussSelection: "Discuss your options",
    directions: "Equipment categories",
    processNote: "From analysing the idea\nto a working production",
    aboutCaption: "Technology. Planning. Attention to detail.",
    meet: "Discuss working together",
    leaveReview: "Leave a review",
    exampleReview: "Sample review",
    browserReview: "In this browser",
    reviewSaved:
      "Your review has been saved in this browser. Thank you for your feedback.",
    inquiryTitle: "Tell us about your project",
    inquirySubtitle: "Let’s start with the essentials",
    nameLabel: "Your name",
    contactLabel: "Phone or email",
    taskLabel: "Project description",
    namePlaceholder: "How should we address you?",
    contactPlaceholder: "The best way to reach you",
    taskPlaceholder:
      "What do you plan to produce? What equipment are you looking for?",
    prepareInquiry: "Prepare inquiry",
    inquiryPrepared: "Prepared",
    sendInquiry: "Send request",
    inquirySent: "Sent",
    inquirySuccess: "Thank you! Your request has been sent. We will get back to you during business hours.",
    inquirySendError: "We couldn’t send your request. Please try again or contact us by phone or WhatsApp.",
    consentNote: "By sending this request, you agree to the processing of your personal data.",
    pending: "Checking…",
    nameError: "Please enter your name.",
    contactError: "Please enter a valid phone number or email address.",
    taskError: "Please describe your project (at least 10 characters).",
    inquiryError: "We couldn’t prepare your inquiry. Please try again.",
    reviewTitle: "Leave a review",
    reviewIntroTitle: "Your experience\nhelps us\ndo better.",
    reviewIntroText:
      "Tell us about working together — your opinion matters to us.",
    reviewNamePlaceholder: "Name",
    companyLabel: "Company",
    optional: "optional",
    language: "Site language",
    skipToContent: "Skip to content",
    homeAria: (name: string) => `${name} — go to homepage`,
    reviewRatingAria: (rating: number) => `Rated ${rating} out of 5`,
    starAria: (rating: number, label: string) => `${rating} out of 5 — ${label}`,
    reviewStorageNote:
      "Demo mode: your review is saved in this browser only.",
    selectionAria: (title: string) =>
      `Discuss your options: ${title}`,
    phoneLabel: "Phone",
    openNavigation: "Open navigation",
    closeNavigation: "Close navigation",
    sectionsButton: "Sections",
    mainNavigation: "Main navigation",
    ratingLabel: "Your rating",
    reviewLabel: "Your review",
    reviewPlaceholder: "What did you like? What could be better?",
    saveReview: "Save",
    savingReview: "Saving…",
    reviewSuccess: "Saved",
    ratingError: "Please select a rating from 1 to 5.",
    reviewError: "Please write your review.",
    closeReview: "Close",
    reviewSavedButton: "Review saved",
    enableDarkTheme: "Switch to dark theme",
    enableLightTheme: "Switch to light theme",
    storageError:
      "We couldn’t save your review. Check that your browser allows data storage.",
  },
  navigation: [
    {
      "id": "top",
      "label": "Home"
    },
    {
      "id": "process",
      "label": "Stages"
    },
    {
      "id": "expertise",
      "label": "Expertise"
    },
    {
      "id": "equipment",
      "label": "Equipment"
    },
    {
      "id": "grants",
      "label": "Funding"
    },
    {
      "id": "projects",
      "label": "Projects"
    },
    {
      "id": "contacts",
      "label": "Contact"
    }
  ],
  sections,
  hero: {
    "eyebrow": "YOUR TECHNOLOGY AND CONSULTING PARTNER",
    "title": "We launch and scale manufacturing, turnkey",
    "accent": "turnkey",
    "subtitle": "We source and supply industrial equipment from global manufacturers, support plant launches and help businesses attract government funding.",
    "image": images.hero,
    "imageAlt": "An automated production line with industrial robots and a conveyor",
    "stageLabel": "Illustrative image",
    "chips": [
      "Funding",
      "Equipment",
      "Launch"
    ],
    "benefits": [
      {
        "title": "Turnkey",
        "text": "From idea analysis to launch and ongoing support"
      },
      {
        "title": "Global manufacturers",
        "text": "Equipment sourced from different countries"
      },
      {
        "title": "Funding",
        "text": "Help with government support programmes"
      },
      {
        "title": "One partner",
        "text": "Technology, supply and consulting together"
      }
    ]
  },
  equipment: {
    eyebrow: "CATEGORIES",
    title: "Every manufacturer\nneeds its own solution.",
    description:
      "From a single machine to a full production line. We start with your goals and select the right equipment.",
    items: [
      {
        title: "Packaging production",
        image: images.packaging,
        imageAlt: "A packaging machine with a film roll and conveyor",
        text: "Equipment for packaging manufacturing, filling and packing.",
        icon: "package",
        tag: "Packing and filling",
      },
      {
        title: "Food production",
        image: images.food,
        imageAlt: "A food production line with stainless steel tanks",
        text: "Solutions for processing raw materials and manufacturing food products.",
        icon: "wheat",
        tag: "Processing and production",
      },
      {
        title: "Building materials",
        image: images.materials,
        imageAlt: "A press for making concrete blocks",
        text: "Equipment for manufacturing building materials and construction products.",
        icon: "blocks",
        tag: "Materials and products",
      },
      {
        title: "Chemical production",
        image: images.chemical,
        imageAlt: "Chemical reactors with agitators and pipework",
        text: "Equipment selection based on your product and manufacturing process.",
        icon: "flask",
        tag: "Mixing and processing",
      },
      {
        title: "Other industries",
        image: images.other,
        imageAlt: "An industrial robot next to a CNC machining centre",
        text: "Tell us what you want to produce. Together we’ll define what to look for.",
        icon: "settings",
        tag: "Tailored to your task",
      },
    ],
  },
  process: {
    "eyebrow": "END-TO-END BUSINESS SUPPORT",
    "title": "From an idea to your own production",
    "stageLabel": "Stage",
    "items": [
      {
        "label": "Idea & market",
        "title": "We analyse your idea\nand the market.",
        "text": "We work out what you want to produce, for whom and under what conditions.",
        "detail": "We discuss the product, raw materials, output and premises. If you only have an idea, we start there."
      },
      {
        "label": "Funding",
        "title": "We identify funding\nprogrammes.",
        "text": "We look at which government support measures may suit your project.",
        "detail": "We help with the business plan and application. The programme organiser makes the decision; approval is not guaranteed."
      },
      {
        "label": "Equipment",
        "title": "We select\nthe equipment.",
        "text": "We compare solutions from manufacturers in different countries against your production needs.",
        "detail": "We discuss specifications, configuration and automation options."
      },
      {
        "label": "Delivery",
        "title": "We arrange\ninternational delivery.",
        "text": "We agree on the terms and procedure for delivering equipment to your site.",
        "detail": "Timelines and terms are set for each project and agreed before delivery."
      },
      {
        "label": "Installation & launch",
        "title": "We support installation\nand production launch.",
        "text": "We help you get from delivered equipment to a working line.",
        "detail": "The scope of installation and commissioning work is agreed for each project."
      },
      {
        "label": "Ongoing support",
        "title": "We stay with you\nafter launch.",
        "text": "We discuss operation, upgrades and expansion of your production.",
        "detail": "When it is time to scale, we help you plan the next stage."
      }
    ]
  },
  expertise: {
    "eyebrow": "OUR EXPERTISE",
    "title": "More than equipment. The whole production journey.",
    "text": "We are experts in the areas that make up launching and growing a manufacturing business.",
    "teamBadge": "In-house team",
    "teamItems": [
      { "title": "Earthworks", "text": "We prepare sites for production with our own earthworks specialists." },
      { "title": "Construction works", "text": "Our own team builds and prepares facilities for equipment installation." }
    ],
    "items": [
      {
        "title": "Automation and modernisation",
        "text": "We find ways to upgrade existing processes and raise the level of automation."
      },
      {
        "title": "Technology consulting",
        "text": "We examine the technology, process requirements and parameters of the future line."
      }
    ]
  },
  funding: {
    "eyebrow": "GOVERNMENT BUSINESS SUPPORT",
    "title": "Subsidies, grants and preferential financing",
    "text": "We help entrepreneurs understand support measures and get their projects ready to apply.",
    "items": [
      {
        "title": "Programme selection",
        "text": "We match government funding programmes to your project."
      },
      {
        "title": "Subsidies and grants",
        "text": "We support you in obtaining subsidies and grants."
      },
      {
        "title": "Preferential financing",
        "text": "We assist in attracting preferential financing."
      },
      {
        "title": "Business plans and investment projects",
        "text": "We prepare business plans and investment projects."
      },
      {
        "title": "Consultations",
        "text": "We advise on government support measures."
      },
      {
        "title": "Applications",
        "text": "We support entrepreneurs as they submit applications."
      }
    ],
    "note": "Eligibility depends on the programme. The organiser decides whether to grant support; approval is not guaranteed.",
    "button": "See available programmes"
  },
  projects: {
    eyebrow: "COMPLETED PROJECTS",
    title: "Equipment on site",
    text: "Real installations we have worked with. We’ll share details on each project during a consultation.",
    industryLabel: "Industry",
    equipmentLabel: "Equipment",
    items: [
      { title: "Pile production", industry: "Construction, precast concrete", equipment: "Pile casting line with a gantry machine", image: images.projectPiles, imageAlt: "Production hall with pile moulds and a gantry machine" },
      { title: "Concrete plant", industry: "Construction", equipment: "Concrete batching plant, 120 m³/h", image: images.projectConcrete, imageAlt: "Concrete batching plant with two silos on a construction site" },
      { title: "Pile cages", industry: "Construction, precast concrete", equipment: "Reinforcement cage winding machine", image: images.projectCages, imageAlt: "Close-up of a reinforcement cage winding machine" },
    ],
    button: "Discuss your project",
  },
  trust: {
    "eyebrow": "WHY YOU CAN TRUST US",
    "title": "The company in facts",
    "text": "This section is reserved for confirmed company data. Figures and names will appear once verified.",
    "badge": "Data to be added",
    "numbers": [
      "completed projects",
      "years of experience",
      "supply countries",
      "industries"
    ],
    "blocks": [
      {
        "title": "Supply geography",
        "text": "Countries that equipment is supplied from and delivered to."
      },
      {
        "title": "Partners and manufacturers",
        "text": "Companies with confirmed cooperation."
      },
      {
        "title": "Clients",
        "text": "Businesses that have agreed to be named."
      },
      {
        "title": "Expert team",
        "text": "Specialists, their roles and experience."
      }
    ]
  },
  leads: {
    eyebrow: "WHERE TO START",
    title: "Choose your task",
    items: [
      { topic: "consultation" as Topic, title: "Free consultation", text: "We discuss your idea and suggest where to begin.", button: "Get a free consultation" },
      { topic: "launchCost" as Topic, title: "Launch cost", text: "We collect the inputs needed to estimate your production.", button: "Estimate launch cost" },
      { topic: "equipment" as Topic, title: "Equipment", text: "We select industrial equipment for your product.", button: "Find equipment" },
      { topic: "funding" as Topic, title: "Funding", text: "We tell you about available government programmes.", button: "Explore programmes" },
      { topic: "investment" as Topic, title: "Investment project", text: "We discuss the project, business plan and next steps.", button: "Discuss a project" },
    ],
    whatsapp: "Contact us on WhatsApp",
    whatsappPending: "WhatsApp: number to be added",
  },
  about: {
    "eyebrow": "ABOUT US",
    "title": "A partner for growing\nyour production.",
    "text": "We source and supply industrial equipment internationally from manufacturers in different countries, and we support businesses as they launch, modernise and scale.",
    "second": "We want you to have more than a machine: a clear path to a working production, with technology, funding and support.",
    "image": images.about,
    "imageAlt": "A modern production hall with automated lines"
  },
  reviews: {
    eyebrow: "FEEDBACK",
    title: "Client reviews",
    text: "This section is for impressions of working together. For now it shows layout samples. You can add your own review in this browser.",
    demoNote: "Demo mode: your review is saved in this browser only",
    seeds: [
      {
        id: "example-1",
        name: "Client name",
        company: "Client company",
        rating: 5,
        text: "A review about equipment selection and working with the team will appear here.",
        example: true,
      },
      {
        id: "example-2",
        name: "Client name",
        company: "Manufacturing company",
        rating: 5,
        text: "Here you can describe your project, how the work went and what proved especially useful.",
        example: true,
      },
    ],
  },
  faq: {
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    title: "The essentials, explained.",
    previous: "Previous question",
    next: "Next question",
    chooseQuestion: "Choose a question",
    carousel: "carousel",
    slide: "slide",
    slideAria: (index: number, count: number) => `${index} of ${count}`,
    questionAria: (index: number, question: string) =>
      `Question ${index}: ${question}`,
    announcement: (index: number, count: number, text: string) =>
      `Question ${index} of ${count}. ${text}`,
    items: [
      {
        topic: "Equipment selection",
        question: "How does equipment selection begin?",
        questionLines: ["How does equipment", "selection begin?"],
        answer:
          "We discuss your product, process requirements and starting conditions.\n\nIt helps to know your raw materials, target output and the size and layout of your premises. If you don’t have this information yet, we’ll start with your idea.",
      },
      {
        topic: "From idea to production",
        question: "Can I contact you if I only have a production idea?",
        questionLines: [
          "Can I contact you if I only",
          "have a production idea?",
        ],
        answer:
          "Yes. Tell us what you want to produce.\n\nTogether we’ll define the initial parameters and discuss directions for selecting equipment.",
      },
      {
        topic: "Cost and timelines",
        question: "What determines delivery cost and lead time?",
        questionLines: ["What determines delivery", "cost and lead time?"],
        answer:
          "The type of equipment, its configuration, the manufacturer’s production schedule and the agreed delivery terms.\n\nWe set specific terms after clarifying your requirements.",
      },
      {
        topic: "Grant preparation",
        question: "Does preparation guarantee that I’ll receive a grant?",
        questionLines: [
          "Does preparation guarantee",
          "that I’ll receive a grant?",
        ],
        answer:
          "Preparing a project does not guarantee approval.\n\nRequirements and selection procedures depend on the programme. Its organiser decides whether to grant support.",
      },
      {
        topic: "First contact",
        question: "What information do you need for a first inquiry?",
        questionLines: ["What information do you need", "for a first inquiry?"],
        answer:
          "Your name, a convenient way to reach you and a short description of your project.\n\nIf you have a technical specification, let us know — we can discuss the materials separately.",
      },
    ],
  },
  contacts: {
    waveTitle: "Let’s discuss your production",
    eyebrow: "LET’S START A CONVERSATION",
    title: "What do you want\nto produce?",
    text: "Tell us about your idea or task. Together we’ll work out where to begin.",
    ...contactDetails,
    placeholder: "Contact details to be added",
    demoNote: "Demo form. No data is sent to the company.",
    success:
      "Your inquiry has been prepared in demo mode. The details were checked but not sent: the inquiry service is not connected yet.",
  },
  footer: {
    description: "Launching, modernising and scaling production: equipment, technology and funding.",
    legal: "Space for company legal details",
    copyright: "Preliminary template",
  },
};

export default en;
