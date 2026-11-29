import type { SiteContent } from "./ru";
import { contactDetails, images, sections } from "../shared";

const en: SiteContent = {
  meta: {
    title: "Company Name — industrial equipment for your business",
    description:
      "Selection and delivery of industrial equipment from China to Kazakhstan. Support in preparing projects for government grant programmes.",
  },
  name: "Company Name",
  tagline: "Solutions for your manufacturing",
  ui: {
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
    imageEyebrow: "TECHNOLOGY THAT BECOMES OPPORTUNITY",
    heroFootnote: "Built around your business, not the other way round.",
    origin: "China",
    destination: "Kazakhstan",
    processNote: "From the first conversation\nto arranging delivery",
    artCaption: "IDEA → PROJECT → OPPORTUNITY",
    aboutCaption: "Focus on the task. Respect for detail.",
    meet: "Get to know us",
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
    themeChoice: "Theme selection",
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
    lightTheme: "Light theme",
    lampHint: "Pull to change\nthe theme",
  },
  navigation: [
    { id: "top", label: "Home" },
    { id: "equipment", label: "Equipment" },
    { id: "process", label: "How we work" },
    { id: "grants", label: "Grants" },
    { id: "reviews", label: "Reviews" },
    { id: "contacts", label: "Contacts" },
  ],
  sections,
  hero: {
    rollLead: "Equipment for",
    rollPhrases: [
      "food production",
      "packaging production",
      "building materials production",
    ],
    rollFinal: "your business",
    eyebrow: "FROM CHINA. FOR BUSINESSES IN KAZAKHSTAN.",
    title: "Industrial\nequipment\nfrom China to Kazakhstan",
    subtitle: "Equipment sourcing and delivery tailored to your business needs",
    image: images.hero,
    imageAlt: "Industrial equipment in a bright production workshop",
    caption: "From a production idea to the right equipment.",
    note: "Selection. Agreement. Delivery.",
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
        imageAlt:
          "Illustration of a packaging machine with a conveyor and a roll of film",
        text: "Equipment for packaging manufacturing, filling and packing.",
        icon: "package",
        tag: "Packing and filling",
      },
      {
        title: "Food production",
        image: images.food,
        imageAlt:
          "Illustration of a food processing unit with a stainless steel tank",
        text: "Solutions for processing raw materials and manufacturing food products.",
        icon: "wheat",
        tag: "Processing and production",
      },
      {
        title: "Building materials",
        image: images.materials,
        imageAlt: "Illustration of equipment for making concrete blocks",
        text: "Equipment for manufacturing building materials and construction products.",
        icon: "blocks",
        tag: "Materials and products",
      },
      {
        title: "Chemical production",
        image: images.chemical,
        imageAlt: "Illustration of an enclosed industrial mixing unit",
        text: "Equipment selection based on your product and manufacturing process.",
        icon: "flask",
        tag: "Mixing and processing",
      },
      {
        title: "Other industries",
        image: images.other,
        imageAlt: "Illustration of a robotic production cell",
        text: "Tell us what you want to produce. Together we’ll define what to look for.",
        icon: "settings",
        tag: "Tailored to your task",
      },
    ],
  },
  process: {
    eyebrow: "HOW WE WORK",
    title: "A clear process.\nAt every step.",
    stageLabel: "Stage",
    items: [
      {
        label: "Discussion",
        title: "We discuss your\nproduction goals.",
        text: "We clarify what you plan to produce, your process requirements and your starting conditions.",
        detail: "First, we discuss materials, output and premises. If you only have an idea, we can start there.",
      },
      {
        label: "Selection",
        title: "We select equipment\nto suit your needs.",
        text: "We review options from China and compare them against the needs of your production.",
        detail: "We discuss specifications and configuration before agreeing on a suitable solution.",
      },
      {
        label: "Agreement",
        title: "We agree on the solution\nand delivery terms.",
        text: "We discuss specifications, configuration and terms, and finalise all agreements before delivery.",
        detail: "We clarify the selected option before arranging equipment delivery.",
      },
      {
        label: "Delivery",
        title: "We arrange delivery\nto Kazakhstan.",
        text: "We agree on how the equipment will be delivered to Kazakhstan and stay in touch throughout the project.",
        detail: "Delivery arrangements and terms are agreed for each project after the solution is confirmed.",
      },
    ],
  },
  grants: {
    eyebrow: "OPPORTUNITIES TO GROW",
    title: "Big plans\nstart with preparation.",
    text: "We help you prepare your project to apply for government grants. Let’s discuss your idea, your initial data and possible next steps.",
    note: "Eligibility terms depend on the programme. The organiser decides whether to grant support — approval is not guaranteed.",
    button: "Discuss grant opportunities",
  },
  about: {
    eyebrow: "ABOUT THE COMPANY",
    title: "First, we listen.\nThen we propose.",
    text: "We build our work around business needs. We help you make sense of equipment options and make an informed decision for your production.",
    second:
      "Clear agreements, attention to detail and open dialogue at every stage matter to us.",
    image: images.about,
    imageAlt: "An engineer working with production equipment",
  },
  reviews: {
    eyebrow: "FEEDBACK",
    title: "Your experience matters.",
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
    description: "Equipment for your business’s next step.",
    legal: "Space for company legal details",
    copyright: "Preliminary template",
  },
};

export default en;
