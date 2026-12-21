import type { Project } from "@/lib/content/types";

/**
 * Case studies, taken from the visible sections of Kahaan's Notion portfolio
 * (Consumer Product Experience, Collaborating with Founders & Brands, Academics).
 * Edited for the web; nothing here comes from the page's hidden toggles.
 * Order is the order shown on /work.
 */
export const projects: Project[] = [
  {
    slug: "hike-messenger",
    title: "Hike Messenger: Life through Stickers",
    client: "Hike Messenger",
    year: 2018,
    role: "UX Researcher",
    about: {
      subtitle: "India · Consumer messaging · 2018",
      description:
        "An Indian messaging app launched in 2012 as smartphones and mobile data expanded, competing in a market where WhatsApp held roughly 90% share.",
    },
    summary:
      "Research at an Indian messaging app competing with a rival that held 90% of the market: surveys, calling exercises, prototype tests, more than 100 usability sessions and ethnography in two countries.",
    bodyHtml: `
<p>Hike, a messaging company, launched in India in 2012, just as smartphones got cheaper and data got better. WhatsApp had arrived two years earlier and held around 90% of the Indian market. I joined Hike as a UX research intern in 2018 and became a full-time employee a few months later.</p>
<blockquote><p>Lacking a sustainable business model and depending solely on investor funding has its downsides. Hike was a victim of both.</p></blockquote>

<h2>Survey campaigns</h2>
<p>In my first months I sent questionnaires to users on app usage, feedback on particular features and the interface. The link went out through a campaign manager to 500 users at a time to get a useful number of responses.</p>
<p>The craft was in the balance between the number and the type of questions. Too many, and people left the survey half done. Too few, and we didn't get the insight we needed.</p>

<h2>The calling exercise</h2>
<p>The fastest way to investigate usability problems and bugs was to call the people who were facing them. We asked, for example, why a share of new users dropped off during onboarding. I prepared the questions alongside the contact list, recorded what people told us, and shared the sheet with development and product so they could read the responses directly.</p>
<p>Only a handful of people picked up, and fewer still went into detail. So the UX report that followed weighted the findings that mattered most, for example: six out of ten participants mentioned the app crashing as soon as they opened it.</p>

<h2>Prototypes that explain themselves</h2>
<blockquote><p>Good design is also an act of communication between the designer and the user, except that all the communication has to come about by the appearance of the device itself. The device must explain itself.</p><cite>Donald A. Norman</cite></blockquote>
<p>New interface designs were tested with real users before development. I sat with designers and product managers to note exactly what each test needed to answer. Screens were made in Sketch and prototyped in Principle, and outdated or missing screens were a constant problem in sessions.</p>
<p>Against the common view at the time, I came to believe a test prototype should have every tap working: where a screen hasn't been designed yet, show a short description of what it will hold, and a way back.</p>

<h2>In-depth interviews</h2>
<p>I wrote interview guides, shared them with other teams to add their questions, and refined the result for each session. A recruitment agency found participants by gender, age, app usage and years on Hike.</p>
<p>Each 40-minute session opened with an ice-breaker to build rapport, moved to the key questions and ended with usability testing. Most participants were students and young professionals, so a conversation about a recent match, film or game went a long way. I took part in more than 100 usability sessions across cities in India.</p>
<p>I learned to write questions that let the interviewer follow the participant rather than the script. Start broad ("What do you think of the AI products this company offers?") and branch on the answer, instead of leading ("Will you use this one?"). A rigid guide misses the insight that comes from the unexpected reply.</p>

<h2>Ethnography in Gujarat and Dhaka</h2>
<p>In Gujarat, we spent two weeks across Ahmedabad, Mehsana, Rajkot and Junagadh studying the online and offline lives of people aged 18 to 25, 25 to 30 and over 30, both Hike users and non-users. To understand their context properly, we interviewed people in their homes.</p>
<p>A second study took us to Dhaka, Bangladesh, where I took notes in focus group discussions.</p>

<h2>Community meet-ups</h2>
<p>India is diverse in language, culture and expression, so we needed to know the needs and frustrations of users in different states. I set up and ran community meet-ups in New Delhi, Jaipur, Indore, Hyderabad, Kolkata, Pune and Lucknow, with group discussions, co-creation workshops, concept tests and time for participants to talk with Hike's designers and developers. One of them, with students in Lucknow, was about the stickers themselves.</p>
<p>Meeting Hike users in person showed me how they actually behave and how they use the app.</p>
`,
  },
  {
    slug: "alinma-bank",
    title: "Alinma Bank: The Arab Connection",
    client: "Alinma Bank",
    year: 2022,
    role: "UX Researcher & Designer",
    about: {
      subtitle: "Riyadh, Saudi Arabia · Retail banking · 2022",
      description:
        "A Saudi retail bank whose in-house Digital Factory rebuilt its 2013 retail banking app from scratch as part of Saudi Vision 2030.",
    },
    summary:
      "Rebuilding the research practice inside a Saudi bank's digital factory, for a retail banking app redesigned from scratch under Saudi Vision 2030.",
    bodyHtml: `
<p>In February 2022 I joined a digital transformation programme for Alinma Bank in Riyadh, Saudi Arabia. The team needed someone who could do both UX research and design, and act as the bridge between the two. The bank's initiative grew out of Saudi Vision 2030, which focuses on quality of life, a more diverse economy and global engagement.</p>
<blockquote><p>The programme gave me a completely new culture: teammates in different cities and countries, bank employees from many departments and research participants across the Kingdom. It wouldn't have been possible without today's collaboration tools. It also gave me one of my favourite culture shocks: weekends on Friday and Saturday, and work on Sunday.</p></blockquote>

<h2>Retail banking</h2>
<p>The product was Alinma's retail banking app. It launched in 2013 but no longer felt like a modern app for young customers, while apps like STC Pay and other banks' apps were popular with them, and one app focused only on children and teenagers. The bank needed to rethink its digital experience from scratch, using what had changed in behaviour, design and technology.</p>

<h2>The Alinma Digital Factory</h2>
<p>The bank's in-house design department, the Alinma Digital Factory, had people on site in Riyadh and remotely in India and the Middle East. I worked remotely from New Delhi.</p>
<p>The work followed an agile process: backlog management, sprint planning, daily stand-ups and development, shared by product, strategy, design and engineering. The UX team was split into four squads, one each for onboarding, savings, borrowing and bill payments, with microfinance and rewards added later. Each squad had a product owner from the bank who brought its processes, business logic and constraints into the app's flows.</p>

<h2>Designing for local culture</h2>
<p>Take Aisha, a 21-year-old student in Riyadh, saving for a trip to the UAE with friends. In the new app she can add that goal, or pick a ready-made one, in a few steps, and the bank sets money aside on the schedule she chooses.</p>
<p>The app also took features straight from Saudi culture. Qattah means splitting the bill: when one friend pays for the group's meal, they send everyone a Qattah request, and Aisha pays her share back instantly. Jameya was another.</p>
<p>When a product is made for its customers' own culture, they feel it belongs to them.</p>

<h2>Fixing how the team tested</h2>
<p>When I joined, I mapped how the squads were working, collaborating and communicating, in swim lanes taken from a service blueprint. Testing was the weak point. Designers and product owners would show screens to participants and ask leading questions with no plan, and the findings leaned towards what the bank wanted to hear. Internal testers from the bank's Beta Community were sometimes reluctant to criticise their employer's product, too.</p>
<p>I proposed a workflow, with templates for each stage:</p>
<ul>
<li><strong>Test planning sheet.</strong> Whoever wanted a test filled in the journey, the date, participant requirements, remote or hybrid, language, key questions and a link to the prototype.</li>
<li><strong>Stitched prototypes.</strong> Each squad had several Figma files, so a prototype that was part of a bigger flow often broke during a session. I joined the squads' prototypes into one, happy paths and error states included.</li>
<li><strong>Interview guides</strong> grouped by theme, so every key priority was covered.</li>
<li><strong>A note-taking table</strong>, so raw observations went straight into one place during the session.</li>
<li><strong>Affinity mapping</strong> to find patterns across sessions.</li>
<li><strong>A one-page insight report</strong> in three parts: the session's priorities and participants; the prototype journey, marked where people struggled, next to the discussion guide; and highlights split into observations and expectations.</li>
</ul>
<p>Sessions ran remotely in the bank's approved video tool, since security policy ruled out most research platforms. A three-screen setup kept the interview guide, the prototype and the participant in view at once. One limit remained: in internal sessions participants couldn't control the prototype themselves, so we walked them through each screen.</p>
<p>The research agency's reports arrived late, and the team needed something more nuanced: the why behind what participants said. The insight report was built to give the squads that.</p>
`,
  },
  {
    slug: "reliablii",
    title: "Reliablii: Practice management for dental clinics",
    client: "Reliablii",
    role: "UX designer, 0 to 1",
    about: {
      subtitle: "Austin, Texas · Dental practice software",
      description:
        "An early-stage startup building a browser-based practice management tool designed around the day-to-day workflows of dental clinic front desks.",
    },
    summary:
      "Designing the first version of a browser-based practice management tool for the front desk of dental clinics in Austin, Texas, with two founders and a two-month runway to an MVP.",
    bodyHtml: `
<p>A conversation over coffee in New Delhi about UX for productivity tools led to an introduction: two founders, one from cybersecurity and one from sales, were building a practice management tool for dental clinics in Austin, Texas. One founder's family works in dentistry, which kept the team close to what was happening in the industry.</p>
<blockquote><p>Deconstructing the brief, asking the right questions big and small, building efficient workflows and working prototypes, and keeping a great rapport with the team moved us in the right direction. Being a designer is more about co-creation, empathy and business goals than holding on to the concept in the back of your mind.</p></blockquote>

<h2>The role</h2>
<p>The founders wanted guidance on how to get the experience right. The MVP had two months, with the next phase planned from its feedback. For 0 to 1 work, the three design variations in the first proposal were unrealistic, so I proposed unlimited variations, because the design would keep changing with every round of user testing. Looking back it was the right call: it let ideas flow freely, and there were plenty of last-minute changes before the MVP shipped.</p>

<h2>The industry</h2>
<p>There are more than 155,000 dental practices in the United States, most of them privately run. Open Dental is one of the most widely used practice management tools, and it is expensive and very hard to use.</p>
<p>The founders arrived with a document of goals, features and design themes, and notes from interviews with clinic staff. I made the case for stopping being feature-first and starting from the real users and their context, beginning with the front desk.</p>

<h2>A day at the front desk</h2>
<p>From the founders' interviews at clinics across Austin, I mapped the front-desk worker's tasks, sub-tasks and pain points. The problems that came up most were scheduling and overlapping appointments, insurance and billing, poor communication with patients, long waits, patients' anxiety, a high volume of calls and messages, manual data entry errors and tools that didn't work together. The tasks done most often were checking patients in quickly, fitting walk-ins into the day, handling schedule changes and keeping data clean.</p>

<h2>The product</h2>
<p>We all know the feeling of walking into a luxury hotel: the atmosphere makes you want to stay. Reliablii's onboarding aimed to give front-desk staff the same feeling, so the tool felt like the consumer apps they use every day.</p>
<p>The MVP was a responsive browser app, since most clinics run the front desk on a desktop computer and nothing would need installing. It had five modules:</p>
<ul>
<li><strong>Lounge</strong>, a dashboard with the day at a glance.</li>
<li><strong>Pulse</strong>, the essential business numbers, to see how the practice is growing.</li>
<li><strong>Connect</strong>, two-way text and email with patients, with starter templates.</li>
<li><strong>Appointments</strong>, to see and change appointments at every stage.</li>
<li><strong>Flow</strong>, a few ready-made automations to take repetitive tasks off the team.</li>
</ul>
<p>The whole team worked in FigJam, and I planned the board so the project could be managed from it.</p>
`,
  },
  {
    slug: "persuasion-without-manipulation",
    title: "Persuasion without manipulation",
    client: "Hyper Island master's thesis",
    year: 2021,
    role: "Researcher",
    about: {
      subtitle: "Hyper Island & Teesside University, UK · 2021",
      description:
        "MA in Digital Experience Design — a multidisciplinary programme centred on learning by doing with real clients, design thinking, prototyping, and emerging technology.",
    },
    summary:
      "My Digital Experience Design thesis asked how persuasion techniques can raise motivation and engagement ethically, and tested a framework of rewards on The LifeNaut Project.",
    bodyHtml: `
<p>The Industry Research Project is the final thesis of the Digital Experience Design master's at Hyper Island. Mine, completed in December 2021, looked at persuasion techniques in the form of rewards, and what they do to motivation and engagement on digital products.</p>
<blockquote><p>How might we apply persuasion techniques to increase user motivation and engagement in ethical ways?</p></blockquote>

<h2>The partner</h2>
<p>The research was done with The LifeNaut Project, a platform built around preserving a person's consciousness digitally, with tools that help people reflect on their thoughts regularly. I used both qualitative and quantitative methods to understand its problems and opportunities.</p>

<h2>The theory</h2>
<p>Psychologists and behaviour specialists like B. F. Skinner and BJ Fogg have studied rewards and motivation for decades. I worked through Fogg's Behaviour Model, the Hook Model, the Functional Triad, the Indistractable model, nudge theory, user engagement research and Yu-Kai Chou's Octalysis framework, and focused on four of its core drives: epic meaning and calling, development and accomplishment, ownership and possession, and unpredictability and curiosity. The line I held throughout was persuasion, not manipulation.</p>

<h2>The framework</h2>
<p>The result was a conceptual framework called T.R.M: Traction, Reward mechanism and Motivation. The working hypothesis was that a mix of fixed-action, rolling and sudden rewards raises motivation and leads to more engagement.</p>

<h2>What the tests showed</h2>
<ul>
<li><strong>Onboarding with meaning.</strong> Pairing the "epic meaning and calling" drive with an onboarding flow worked better than the existing site, which dropped new visitors straight into the platform. Participants felt part of something bigger, and that they were investing in their own future.</li>
<li><strong>Rewards in context.</strong> Rewards tied to a specific task got a strongly positive response, and showed that people need to know clearly what a reward is for and what it lets them do.</li>
<li><strong>Less is more.</strong> A landing screen with fewer options conveyed its content better, and raised both "epic meaning" and "ownership and possession".</li>
</ul>

<h2>The conclusion</h2>
<p>Persuasive techniques did create motivation and engagement on the platform, but only when applied with care to strengthen one specific motivational drive. The kind of reward has to follow from what the product is for.</p>
`,
  },
];
