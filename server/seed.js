import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/user.model.js";
import Interview from "./models/interview.model.js";
import Message from "./models/message.model.js";
import Notification from "./models/notification.model.js";

dotenv.config();

/**
 * Idempotent seed script for PrepStack.
 * Creates 20 realistic demo users (12 interviewers, 8 interviewees) with
 * local warm-editorial SVG avatars under /avatars/, plus linked interviews,
 * direct messages, and notifications.
 *
 * Safe to run repeatedly — never creates duplicates.
 *
 * Demo password (all seeded accounts): PrepStack@123
 */

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "PrepStack@123";

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const SEED_USERS = [
  // ── 12 Interviewers across all categories ──
  {
    name: "Aarav Mehta",
    email: "aarav.mehta@demo.prepstack.dev",
    role: "interviewer",
    category: "Tech",
    skills: ["System Design", "Node.js", "PostgreSQL", "Distributed Systems"],
    experience: 8,
    currentCompany: "Atlassian",
    rating: 4.9,
    interviewsTaken: 28,
    isAvailable: true,
    profilePicture: "/avatars/aarav-mehta.svg",
    bio: "Staff backend engineer focused on distributed systems, API reliability, and practical system design coaching.",
    linkedin: "https://linkedin.com/in/aarav-mehta-demo",
    github: "https://github.com/aarav-mehta-demo",
    createdAt: daysAgo(190),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Ananya Iyer",
    email: "ananya.iyer@demo.prepstack.dev",
    role: "interviewer",
    category: "Tech",
    skills: ["React", "TypeScript", "Frontend Architecture", "Performance"],
    experience: 6,
    currentCompany: "Stripe",
    rating: 4.8,
    interviewsTaken: 22,
    isAvailable: true,
    profilePicture: "/avatars/ananya-iyer.svg",
    bio: "Senior frontend engineer helping candidates nail UI architecture, React internals, and live coding clarity.",
    linkedin: "https://linkedin.com/in/ananya-iyer-demo",
    github: "https://github.com/ananya-iyer-demo",
    createdAt: daysAgo(172),
    lastActiveAt: daysAgo(0),
  },
  {
    name: "Kenji Takahashi",
    email: "kenji.takahashi@demo.prepstack.dev",
    role: "interviewer",
    category: "Tech",
    skills: ["Algorithms", "C++", "Python", "Dynamic Programming"],
    experience: 7,
    currentCompany: "Datadog",
    rating: 4.7,
    interviewsTaken: 21,
    isAvailable: true,
    profilePicture: "/avatars/kenji-takahashi.svg",
    bio: "Former ICPC finalist conducting calm, structured DSA mocks with detailed complexity walkthroughs.",
    linkedin: "https://linkedin.com/in/kenji-takahashi-demo",
    github: "https://github.com/kenji-takahashi-demo",
    createdAt: daysAgo(160),
    lastActiveAt: daysAgo(2),
  },
  {
    name: "Priya Kulkarni",
    email: "priya.kulkarni@demo.prepstack.dev",
    role: "interviewer",
    category: "HR",
    skills: ["Behavioral Interviews", "STAR Method", "Leadership", "Conflict Resolution"],
    experience: 9,
    currentCompany: "Razorpay",
    rating: 4.85,
    interviewsTaken: 24,
    isAvailable: true,
    profilePicture: "/avatars/priya-kulkarni.svg",
    bio: "Engineering manager & hiring lead sharing what panels really listen for in behavioral and culture-fit rounds.",
    linkedin: "https://linkedin.com/in/priya-kulkarni-demo",
    github: "",
    createdAt: daysAgo(155),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Vikram Nair",
    email: "vikram.nair@demo.prepstack.dev",
    role: "interviewer",
    category: "Finance",
    skills: ["Financial Modeling", "Valuation", "DCF", "Case Studies"],
    experience: 6,
    currentCompany: "Goldman Sachs",
    rating: 4.6,
    interviewsTaken: 14,
    isAvailable: true,
    profilePicture: "/avatars/vikram-nair.svg",
    bio: "VP in corporate finance running realistic technical modeling and investment banking mock interviews.",
    linkedin: "https://linkedin.com/in/vikram-nair-demo",
    github: "",
    createdAt: daysAgo(140),
    lastActiveAt: daysAgo(3),
  },
  {
    name: "Elena Rostova",
    email: "elena.rostova@demo.prepstack.dev",
    role: "interviewer",
    category: "Marketing",
    skills: ["Product Marketing", "Go-To-Market", "Growth Strategy", "Analytics"],
    experience: 7,
    currentCompany: "Notion",
    rating: 4.75,
    interviewsTaken: 16,
    isAvailable: true,
    profilePicture: "/avatars/elena-rostova.svg",
    bio: "Lead product marketer guiding candidates through positioning prompts, launch cases, and storytelling.",
    linkedin: "https://linkedin.com/in/elena-rostova-demo",
    github: "",
    createdAt: daysAgo(132),
    lastActiveAt: daysAgo(2),
  },
  {
    name: "Dr. Meera Krishnan",
    email: "meera.krishnan@demo.prepstack.dev",
    role: "interviewer",
    category: "Healthcare",
    skills: ["Clinical Scenarios", "HealthTech", "Medical Ethics", "Communication"],
    experience: 10,
    currentCompany: "Apollo Digital Health",
    rating: 4.9,
    interviewsTaken: 11,
    isAvailable: true,
    profilePicture: "/avatars/meera-krishnan.svg",
    bio: "Physician and HealthTech advisor coaching residency, clinical ops, and healthcare product candidates.",
    linkedin: "https://linkedin.com/in/meera-krishnan-demo",
    github: "",
    createdAt: daysAgo(125),
    lastActiveAt: daysAgo(4),
  },
  {
    name: "Marcus Johnson",
    email: "marcus.johnson@demo.prepstack.dev",
    role: "interviewer",
    category: "Non-Tech",
    skills: ["Product Management", "Stakeholder Alignment", "Case Prep", "Strategy"],
    experience: 8,
    currentCompany: "Airbnb",
    rating: 4.65,
    interviewsTaken: 19,
    isAvailable: true,
    profilePicture: "/avatars/marcus-johnson.svg",
    bio: "Group PM helping aspiring and senior managers sharpen product sense, prioritization, and metric debates.",
    linkedin: "https://linkedin.com/in/marcus-johnson-demo",
    github: "",
    createdAt: daysAgo(118),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Rohan Deshmukh",
    email: "rohan.deshmukh@demo.prepstack.dev",
    role: "interviewer",
    category: "Tech",
    skills: ["AWS", "Kubernetes", "DevOps", "Terraform"],
    experience: 5,
    currentCompany: "Swiggy",
    rating: 4.4,
    interviewsTaken: 9,
    isAvailable: false,
    profilePicture: "/avatars/rohan-deshmukh.svg",
    bio: "SRE Lead focused on incident response scenarios, cloud infrastructure trade-offs, and CI/CD pipelines.",
    linkedin: "https://linkedin.com/in/rohan-deshmukh-demo",
    github: "https://github.com/rohan-deshmukh-demo",
    createdAt: daysAgo(110),
    lastActiveAt: daysAgo(5),
  },
  {
    name: "Sofia Alvarez",
    email: "sofia.alvarez@demo.prepstack.dev",
    role: "interviewer",
    category: "Others",
    skills: ["UX Research", "Portfolio Review", "Design Critique", "Accessibility"],
    experience: 6,
    currentCompany: "Figma",
    rating: 4.8,
    interviewsTaken: 12,
    isAvailable: true,
    profilePicture: "/avatars/sofia-alvarez.svg",
    bio: "Senior product designer practicing portfolio walkthroughs, app critiques, and whiteboarding sessions.",
    linkedin: "https://linkedin.com/in/sofia-alvarez-demo",
    github: "",
    createdAt: daysAgo(102),
    lastActiveAt: daysAgo(2),
  },
  {
    name: "David Kim",
    email: "david.kim@demo.prepstack.dev",
    role: "interviewer",
    category: "Tech",
    skills: ["Machine Learning", "PyTorch", "SQL", "A/B Testing"],
    experience: 6,
    currentCompany: "Spotify",
    rating: 4.55,
    interviewsTaken: 8,
    isAvailable: true,
    profilePicture: "/avatars/david-kim.svg",
    bio: "ML engineer covering recommendation systems, probability, and applied modeling interview loops.",
    linkedin: "https://linkedin.com/in/david-kim-demo",
    github: "https://github.com/david-kim-demo",
    createdAt: daysAgo(95),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Neha Gupta",
    email: "neha.gupta@demo.prepstack.dev",
    role: "interviewer",
    category: "HR",
    skills: ["Salary Negotiation", "Executive Presence", "Behavioral Prep"],
    experience: 5,
    currentCompany: "Freshworks",
    rating: 4.5,
    interviewsTaken: 7,
    isAvailable: true,
    profilePicture: "/avatars/neha-gupta.svg",
    bio: "Talent partner offering candid feedback on storytelling, career pivots, and offer negotiation.",
    linkedin: "https://linkedin.com/in/neha-gupta-demo",
    github: "",
    createdAt: daysAgo(88),
    lastActiveAt: daysAgo(3),
  },

  // ── 8 Interviewees ──
  {
    name: "Kabir Sharma",
    email: "kabir.sharma@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["JavaScript", "React", "DSA"],
    experience: 1,
    currentCompany: "Infosys",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/kabir-sharma.svg",
    bio: "Frontend developer preparing for product-company SDE-2 interviews.",
    linkedin: "https://linkedin.com/in/kabir-sharma-demo",
    github: "https://github.com/kabir-sharma-demo",
    createdAt: daysAgo(75),
    lastActiveAt: daysAgo(0),
  },
  {
    name: "Sneha Reddy",
    email: "sneha.reddy@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Java", "Spring Boot", "Microservices"],
    experience: 2,
    currentCompany: "Zoho",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/sneha-reddy.svg",
    bio: "Backend engineer sharpening system design and concurrency fundamentals.",
    linkedin: "https://linkedin.com/in/sneha-reddy-demo",
    github: "https://github.com/sneha-reddy-demo",
    createdAt: daysAgo(68),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Dev Patel",
    email: "dev.patel@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Excel", "SQL", "Financial Analysis"],
    experience: 1,
    currentCompany: "EY",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/dev-patel.svg",
    bio: "Analyst pivoting into corporate finance and FP&A leadership tracks.",
    linkedin: "https://linkedin.com/in/dev-patel-demo",
    github: "",
    createdAt: daysAgo(60),
    lastActiveAt: daysAgo(2),
  },
  {
    name: "Nadia Okafor",
    email: "nadia.okafor@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Product Strategy", "SQL", "User Research"],
    experience: 3,
    currentCompany: "Paystack",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/nadia-okafor.svg",
    bio: "Associate PM practicing product-sense and analytics case interviews.",
    linkedin: "https://linkedin.com/in/nadia-okafor-demo",
    github: "",
    createdAt: daysAgo(52),
    lastActiveAt: daysAgo(1),
  },
  {
    name: "Arjun Menon",
    email: "arjun.menon@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Python", "Data Structures", "Machine Learning"],
    experience: 0,
    currentCompany: "IIT Madras (Final Year)",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/arjun-menon.svg",
    bio: "Final-year CS undergrad getting ready for new-grad software engineering loops.",
    linkedin: "https://linkedin.com/in/arjun-menon-demo",
    github: "https://github.com/arjun-menon-demo",
    createdAt: daysAgo(44),
    lastActiveAt: daysAgo(0),
  },
  {
    name: "Liam O'Connor",
    email: "liam.oconnor@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Content Strategy", "SEO", "Lifecycle Marketing"],
    experience: 2,
    currentCompany: "HubSpot Partner Studio",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/liam-oconnor.svg",
    bio: "Growth marketer prepping for product marketing interviews across SaaS teams.",
    linkedin: "https://linkedin.com/in/liam-oconnor-demo",
    github: "",
    createdAt: daysAgo(35),
    lastActiveAt: daysAgo(3),
  },
  {
    name: "Hana Mansour",
    email: "hana.mansour@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["UI Design", "Prototyping", "Design Systems"],
    experience: 2,
    currentCompany: "Freelance Designer",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/hana-mansour.svg",
    bio: "Product designer polishing portfolio narratives and app critique rounds.",
    linkedin: "https://linkedin.com/in/hana-mansour-demo",
    github: "",
    createdAt: daysAgo(28),
    lastActiveAt: daysAgo(2),
  },
  {
    name: "Lucas Fernandez",
    email: "lucas.fernandez@demo.prepstack.dev",
    role: "interviewee",
    category: "",
    skills: ["Node.js", "TypeScript", "Docker"],
    experience: 2,
    currentCompany: "Globant",
    rating: 0,
    interviewsTaken: 0,
    isAvailable: true,
    profilePicture: "/avatars/lucas-fernandez.svg",
    bio: "Full-stack developer practicing backend architecture and live debugging.",
    linkedin: "https://linkedin.com/in/lucas-fernandez-demo",
    github: "https://github.com/lucas-fernandez-demo",
    createdAt: daysAgo(21),
    lastActiveAt: daysAgo(0),
  },
];

async function upsertUser(data, hashedPassword) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = await User.create({ ...data, password: hashedPassword });
    return { user, created: true };
  }
  return { user, created: false };
}

async function seed() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is not set in server/.env");
  }

  await mongoose.connect(process.env.MONGO_URL);
  console.log("Connected to MongoDB for seeding.");

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
  const byEmail = {};
  let usersCreated = 0;

  for (const userData of SEED_USERS) {
    const { user, created } = await upsertUser(userData, hashedPassword);
    byEmail[user.email] = user;
    if (created) usersCreated++;
  }

  console.log(
    `Users processed: ${SEED_USERS.length} total (${usersCreated} newly created, ${SEED_USERS.length - usersCreated} already existed).`,
  );

  // ── Linked Interviews (idempotent via unique pair + category + status + scheduledAt day) ──
  const interviewSpecs = [
    {
      interviewer: "aarav.mehta@demo.prepstack.dev",
      interviewee: "sneha.reddy@demo.prepstack.dev",
      category: "Tech",
      status: "completed",
      requestedAt: daysAgo(30),
      scheduledAt: daysAgo(27),
      rating: 5,
      feedback: "Incredibly clear walkthrough of sharding and caching trade-offs. Felt like a real Staff-level loop.",
    },
    {
      interviewer: "aarav.mehta@demo.prepstack.dev",
      interviewee: "lucas.fernandez@demo.prepstack.dev",
      category: "Tech",
      status: "completed",
      requestedAt: daysAgo(19),
      scheduledAt: daysAgo(16),
      rating: 5,
      feedback: "Great follow-up questions on idempotency and rate limiters. Left with a crisp checklist.",
    },
    {
      interviewer: "ananya.iyer@demo.prepstack.dev",
      interviewee: "kabir.sharma@demo.prepstack.dev",
      category: "Tech",
      status: "completed",
      requestedAt: daysAgo(25),
      scheduledAt: daysAgo(22),
      rating: 5,
      feedback: "Spotted subtle re-render issues right away and explained memoization without hand-waving.",
    },
    {
      interviewer: "kenji.takahashi@demo.prepstack.dev",
      interviewee: "arjun.menon@demo.prepstack.dev",
      category: "Tech",
      status: "completed",
      requestedAt: daysAgo(21),
      scheduledAt: daysAgo(18),
      rating: 5,
      feedback: "Super patient during DP state transitions. Helped me communicate complexity much better.",
    },
    {
      interviewer: "priya.kulkarni@demo.prepstack.dev",
      interviewee: "nadia.okafor@demo.prepstack.dev",
      category: "HR",
      status: "completed",
      requestedAt: daysAgo(24),
      scheduledAt: daysAgo(20),
      rating: 5,
      feedback: "Tightened my STAR stories from 4 minutes down to crisp 90-second answers.",
    },
    {
      interviewer: "vikram.nair@demo.prepstack.dev",
      interviewee: "dev.patel@demo.prepstack.dev",
      category: "Finance",
      status: "completed",
      requestedAt: daysAgo(18),
      scheduledAt: daysAgo(15),
      rating: 4,
      feedback: "Realistic DCF sensitivity drill. Great coaching on executive summary framing.",
    },
    {
      interviewer: "elena.rostova@demo.prepstack.dev",
      interviewee: "liam.oconnor@demo.prepstack.dev",
      category: "Marketing",
      status: "completed",
      requestedAt: daysAgo(15),
      scheduledAt: daysAgo(12),
      rating: 5,
      feedback: "Actionable feedback on positioning and launch metrics. Highly recommend.",
    },
    {
      interviewer: "sofia.alvarez@demo.prepstack.dev",
      interviewee: "hana.mansour@demo.prepstack.dev",
      category: "Others",
      status: "completed",
      requestedAt: daysAgo(14),
      scheduledAt: daysAgo(11),
      rating: 5,
      feedback: "Thoughtful critique of my case study pacing and accessibility callouts.",
    },
    {
      interviewer: "marcus.johnson@demo.prepstack.dev",
      interviewee: "nadia.okafor@demo.prepstack.dev",
      category: "Non-Tech",
      status: "completed",
      requestedAt: daysAgo(12),
      scheduledAt: daysAgo(9),
      rating: 5,
      feedback: "Sharp product sense probing. Pushed me to defend north-star metrics clearly.",
    },
    {
      interviewer: "david.kim@demo.prepstack.dev",
      interviewee: "arjun.menon@demo.prepstack.dev",
      category: "Tech",
      status: "scheduled",
      requestedAt: daysAgo(3),
      scheduledAt: daysFromNow(2),
    },
    {
      interviewer: "ananya.iyer@demo.prepstack.dev",
      interviewee: "kabir.sharma@demo.prepstack.dev",
      category: "Tech",
      status: "scheduled",
      requestedAt: daysAgo(2),
      scheduledAt: daysFromNow(3),
    },
    {
      interviewer: "aarav.mehta@demo.prepstack.dev",
      interviewee: "kabir.sharma@demo.prepstack.dev",
      category: "Tech",
      status: "pending",
      requestedAt: daysAgo(1),
      scheduledAt: null,
    },
    {
      interviewer: "priya.kulkarni@demo.prepstack.dev",
      interviewee: "sneha.reddy@demo.prepstack.dev",
      category: "HR",
      status: "accepted",
      requestedAt: daysAgo(2),
      scheduledAt: null,
    },
    {
      interviewer: "neha.gupta@demo.prepstack.dev",
      interviewee: "dev.patel@demo.prepstack.dev",
      category: "HR",
      status: "pending",
      requestedAt: daysAgo(1),
      scheduledAt: null,
    },
  ];

  let interviewsCreated = 0;
  for (const spec of interviewSpecs) {
    const interviewerId = byEmail[spec.interviewer]._id;
    const intervieweeId = byEmail[spec.interviewee]._id;
    const existing = await Interview.findOne({
      interviewerId,
      intervieweeId,
      category: spec.category,
      status: spec.status,
    });
    if (!existing) {
      await Interview.create({
        interviewerId,
        intervieweeId,
        category: spec.category,
        status: spec.status,
        requestedAt: spec.requestedAt,
        scheduledAt: spec.scheduledAt,
        rating: spec.rating,
        feedback: spec.feedback,
      });
      interviewsCreated++;
    }
  }
  console.log(
    `Interviews processed: ${interviewSpecs.length} total (${interviewsCreated} newly created).`,
  );

  // ── Direct Messages (idempotent via sender/receiver/text) ──
  const messageSpecs = [
    {
      from: "kabir.sharma@demo.prepstack.dev",
      to: "ananya.iyer@demo.prepstack.dev",
      text: "Hi Ananya! Looking forward to our React performance mock session this week.",
      createdAt: daysAgo(2),
    },
    {
      from: "ananya.iyer@demo.prepstack.dev",
      to: "kabir.sharma@demo.prepstack.dev",
      text: "Hey Kabir, likewise! Feel free to bring a tricky state-management question you'd like to dissect.",
      createdAt: daysAgo(1),
    },
    {
      from: "sneha.reddy@demo.prepstack.dev",
      to: "aarav.mehta@demo.prepstack.dev",
      text: "Thanks again for the caching notes after our session — really helped me structure my design doc.",
      createdAt: daysAgo(5),
    },
    {
      from: "aarav.mehta@demo.prepstack.dev",
      to: "sneha.reddy@demo.prepstack.dev",
      text: "Glad it helped! Happy to run a follow-up on distributed queues whenever you're ready.",
      createdAt: daysAgo(4),
    },
    {
      from: "arjun.menon@demo.prepstack.dev",
      to: "david.kim@demo.prepstack.dev",
      text: "Hello David, should I review recommender metrics before our scheduled ML mock?",
      createdAt: daysAgo(1),
    },
    {
      from: "david.kim@demo.prepstack.dev",
      to: "arjun.menon@demo.prepstack.dev",
      text: "Yes! Brush up on precision@K, recall, and offline vs online A/B trade-offs.",
      createdAt: daysAgo(0),
    },
  ];

  let messagesCreated = 0;
  for (const m of messageSpecs) {
    const senderId = byEmail[m.from]._id;
    const receiverId = byEmail[m.to]._id;
    const existing = await Message.findOne({ senderId, receiverId, text: m.text });
    if (!existing) {
      await Message.create({ senderId, receiverId, text: m.text, createdAt: m.createdAt });
      messagesCreated++;
    }
  }
  console.log(
    `Messages processed: ${messageSpecs.length} total (${messagesCreated} newly created).`,
  );

  // ── Notifications (idempotent via recipient/title/message) ──
  const notifSpecs = [
    {
      recipient: "aarav.mehta@demo.prepstack.dev",
      sender: "kabir.sharma@demo.prepstack.dev",
      type: "request",
      title: "New Interview Request",
      message: "Kabir Sharma has requested a Tech interview with you.",
      link: "/received-requests",
      read: false,
    },
    {
      recipient: "ananya.iyer@demo.prepstack.dev",
      sender: "kabir.sharma@demo.prepstack.dev",
      type: "review",
      title: "New 5-Star Review",
      message: "Kabir Sharma left a 5.0 rating on your recent React mock session.",
      link: "/profile",
      read: false,
    },
    {
      recipient: "kabir.sharma@demo.prepstack.dev",
      sender: "ananya.iyer@demo.prepstack.dev",
      type: "request",
      title: "Interview Scheduled",
      message: "Your Tech mock interview with Ananya Iyer is confirmed.",
      link: "/my-requests",
      read: false,
    },
    {
      recipient: "sneha.reddy@demo.prepstack.dev",
      sender: "priya.kulkarni@demo.prepstack.dev",
      type: "request",
      title: "Interview Accepted",
      message: "Priya Kulkarni accepted your HR interview request. Waiting for a time slot.",
      link: "/my-requests",
      read: true,
    },
    {
      recipient: "arjun.menon@demo.prepstack.dev",
      sender: "david.kim@demo.prepstack.dev",
      type: "request",
      title: "Interview Scheduled",
      message: "Your ML mock interview with David Kim is scheduled.",
      link: "/my-requests",
      read: false,
    },
    {
      recipient: "neha.gupta@demo.prepstack.dev",
      sender: "dev.patel@demo.prepstack.dev",
      type: "request",
      title: "New Interview Request",
      message: "Dev Patel has requested an HR interview with you.",
      link: "/received-requests",
      read: false,
    },
  ];

  let notifsCreated = 0;
  for (const n of notifSpecs) {
    const recipient = byEmail[n.recipient]._id;
    const sender = byEmail[n.sender]._id;
    const existing = await Notification.findOne({
      recipient,
      title: n.title,
      message: n.message,
    });
    if (!existing) {
      await Notification.create({
        recipient,
        sender,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link,
        read: n.read,
      });
      notifsCreated++;
    }
  }
  console.log(
    `Notifications processed: ${notifSpecs.length} total (${notifsCreated} newly created).`,
  );

  const [totalUsers, totalInterviews, totalMessages, totalNotifications] =
    await Promise.all([
      User.countDocuments(),
      Interview.countDocuments(),
      Message.countDocuments(),
      Notification.countDocuments(),
    ]);

  console.log("Database totals:", {
    users: totalUsers,
    interviews: totalInterviews,
    messages: totalMessages,
    notifications: totalNotifications,
  });

  await mongoose.disconnect();
  console.log("Seed completed cleanly.");
}

seed().catch(async (err) => {
  console.error("SEED ERROR:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
