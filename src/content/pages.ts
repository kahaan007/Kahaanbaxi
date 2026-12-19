import type { Page } from "@/lib/content/types";

/**
 * Pages kept in the repo. About is taken from the "About Me" page linked in the
 * Introduction section of Kahaan's Notion portfolio, edited for the web.
 */
export const pages: Page[] = [
  {
    slug: "about",
    title: "About",
    summary: "I'm a full stack UX researcher and designer, based in New Delhi.",
    bodyHtml: `
<blockquote><p>You can't connect the dots looking forward; you can only connect them looking backwards.</p><cite>Steve Jobs</cite></blockquote>
<p>That line has guided me in life and in my career. Every experience has taught me something new, and looking back, I can see how the dots connected.</p>

<h2>What I bring</h2>
<p><strong>Curiosity, grit and adaptability.</strong> As an experience designer I need to keep up with what's new and what's coming in design, technology, art and business. The path is never simple, and I have the grit to adapt as it changes.</p>
<p>I'm drawn to what goes on behind the scenes of anything I find delightful, exciting or innovative, whether it's a product or a process. Walking through an airport, my first instinct, after catching my flight, is to wonder about the layers of process happening around me.</p>
<p>I keep up through platform keynotes, online communities, articles, technology review channels and the rumour mill. Beyond design, I follow world events that could change the technology we use every day: writers in Hollywood protesting generative AI, countries banning apps, or Covid-19 bringing Apple and Google together to build exposure tracing. And to step away from the screen, I visit design exhibitions, galleries and museums, to get back in touch with physical material.</p>

<h2>Perspectives</h2>
<p>Four lenses shape how I work: Dieter Rams's functional design and his ten principles, and his ethos of <em>less is more</em>; Don Norman's human-centred approach, through psychology, usability and systems; Jony Ive's sense of aesthetics in service of function; and Yu-Kai Chou's gamification principles, which use motivational drives for long-term engagement.</p>

<h2>Teamwork</h2>
<p>Great products come from teams that work well together. People can rely on me to communicate openly, work consistently and follow through on what's unfinished. UX touches every other department, from engineering to product to marketing, so how a team gets on with each other shapes the work it produces.</p>
<p>Picture a design team that has shipped five projects together. A new one starts, and halfway through come the communication gaps and missing common ground, and a client who isn't happy though the team followed the brief. What went wrong? The team focused on the task, not on itself as a team.</p>
<p>So I think of a team as a product, with the same stages:</p>
<ul>
<li><strong>Onboarding.</strong> Activities like Team DNA, where each person shares in Miro what they need, what they bring, what stress looks like for them and what they want from the project.</li>
<li><strong>Collaboration.</strong> A brief rarely shows a client's whole picture, so we break it down and question it, with stakeholder interviews, question-storming, negative brainstorming and time-boxing. A daily check-in, like Hyper Island's Stinky Fish, shows how everyone is doing. I keep a balance between time alone, to take things in my own way, and time together, for workshops, discussion and decisions.</li>
<li><strong>Presenting.</strong> After the research, synthesis and proposal comes the pitch. Finish three days early and rehearse, to catch problems with the script and the tech before the day.</li>
<li><strong>Offboarding.</strong> When it's over, reflect together and give each other constructive feedback.</li>
</ul>

<h2>Education</h2>
<ul>
<li><strong>MA, Digital Experience Design</strong>, Hyper Island and Teesside University, UK, 2021. Learning by doing, with real clients: digital products, services and strategies in multidisciplinary teams, with a focus on design thinking, prototyping and emerging technology.</li>
<li><strong>Product Design</strong>, MIT Institute of Design, Pune, 2012 to 2017. Approaches, processes and systems for meeting human needs through tangible products, from design ethnography, research and ergonomics to green, sustainable and system design.</li>
</ul>
`,
  },
];
