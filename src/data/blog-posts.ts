import { BlogPost } from "@/types"

export const blogPosts: BlogPost[] = [
  {
    slug: "the-ai-replication-engine-new-experiments-new-results-and-the-road-to-beta",
    title: "The AI Replication Engine: New Experiments, New Results, and the Road to Beta",
    date: "2026-03-30",
    author: "Bruno Barbarioli",
    category: "News",
    excerpt: "When we first introduced the AI Replication Engine in November 2025, the goal was to build a system that could help automate research verification at scale. This update covers broader experiments, clearer benchmarks, and a shorter path to a usable public tool.",
    featuredImage: "",
    content: `<p>When we first introduced the AI Replication Engine in November 2025 (<a href="https://i4replication.org/%F0%9F%A7%A0-the-ai-replication-engine-automating-research-verification/">blog</a>), the goal was to build a system that could help automate research verification at scale. In February 2026 (<a href="https://i4replication.org/the-ai-replication-engine-first-experiments-and-whats-next/">blog</a>), we shared the first benchmark results and showed that autonomous replication was already possible on a real paper with strong performance. This update is the next step in that sequence: broader experiments, clearer benchmarks, and a shorter path from proof of concept to a usable public tool.</p>

<p>What is new now is not just that the system can rerun a replication package. We are expanding the test suite across more papers, more tasks, and more models, with the aim of evaluating the full workflow rather than a single successful run. That means testing not only computational reproducibility, but also the parts of the process that matter for real verification work: catching coding mistakes, handling messy documentation, and checking whether results remain stable under reasonable alternatives.</p>

<p>The newest experimental results are encouraging. Across seven new test sets, the Engine earned Gold on every run. Four test sets achieved perfect scores, and the remaining three still cleared 95 percent. Average performance across the seven runs was 98.2 percent, with completion times between 1.9 and 2.8 minutes. Taken together, these results suggest that the Engine is moving from an impressive one-off replication toward a system that performs consistently across a broader benchmark.</p>

<h3>Newest results</h3>

<table>
<thead><tr><th>Test set</th><th>Grade</th><th>Score</th><th>Matches</th><th>Time</th></tr></thead>
<tbody>
<tr><td>10001</td><td>Gold</td><td>97.3%</td><td>126/130</td><td>2.8 min</td></tr>
<tr><td>10010</td><td>Gold</td><td>100.0%</td><td>60/60</td><td>2.1 min</td></tr>
<tr><td>10011</td><td>Gold</td><td>95.0%</td><td>66/70</td><td>2.0 min</td></tr>
<tr><td>10090</td><td>Gold</td><td>100.0%</td><td>188/188</td><td>2.8 min</td></tr>
<tr><td>10166</td><td>Gold</td><td>100.0%</td><td>45/45</td><td>2.6 min</td></tr>
<tr><td>10167</td><td>Gold</td><td>95.1%</td><td>58/61</td><td>1.9 min</td></tr>
<tr><td>10177</td><td>Gold</td><td>100.0%</td><td>128/128</td><td>1.9 min</td></tr>
</tbody>
</table>

<p><em>These seven runs all landed in the Gold tier, with four perfect matches and the slowest run still finishing in under three minutes.</em></p>

<h3>Project timeline</h3>

<ul>
<li><strong>November 25, 2025:</strong> First blog post published, introducing the AI Replication Engine and its three-agent architecture.</li>
<li><strong>February 11, 2026:</strong> Second blog post published, reporting the first benchmark results and outlining the scaling plan.</li>
<li><strong>April\u2013May 2026:</strong> Large-scale experiments underway.</li>
<li><strong>Mid-May 2026:</strong> EMNLP paper submission.</li>
<li><strong>June 1, 2026:</strong> Beta version released on the website.</li>
</ul>

<p>This is the transition point for the project. The first phase was about defining the architecture. The second was about showing that the Engine could deliver strong replication performance on a real task. The current phase is about systematic evaluation and scaling: understanding where the system already works reliably, where it still fails, and what is needed to make it genuinely useful for journals, researchers, and research organizations.</p>

<p>That is why this stage is less about a single demo and more about infrastructure. If the Engine continues to perform at this level across a larger and more varied benchmark, it will become much easier to imagine a practical verification workflow that combines fast automated checks with targeted human oversight. The next few months should tell us how close that vision really is.</p>`,
  },
  {
    slug: "the-future-of-roi-based-philanthropy-in-the-age-of-ai",
    title: "The Future of ROI-Based Philanthropy in the Age of AI",
    date: "2026-03-25",
    author: "Juan Posada Aparicio",
    category: "Research",
    excerpt: "ROI-based philanthropy is entering a new phase. For a long time, the basic playbook was simple enough to feel sturdy: find a study with a promising result, use the reported effect size to estimate social benefit, compare that benefit to cost.",
    featuredImage: "",
    content: `<p>ROI-based philanthropy is entering a new phase. For a long time, the basic playbook was simple enough to feel sturdy: find a study with a promising result, use the reported effect size to estimate social benefit, compare that benefit to cost, and let the result help shape funding decisions. That model did something important. It gave philanthropy a way to be more disciplined, more evidence-oriented, and less vulnerable to gut feelings, polished storytelling, or whatever issue happened to be attracting the most attention at the moment.</p>

<p>But that model is starting to wobble. Much of philanthropic ROI still depends on published estimates that were never meant to carry quite this much weight, and now AI is making it dramatically easier to scan papers, summarize results, compare interventions, and turn all of that into polished funding proposals. That is genuinely useful, but it also creates a new kind of risk. If philanthropy uses AI to speed up proposal formation without improving how it checks the evidence underneath, it is not necessarily becoming smarter. It may simply be getting faster at sounding confident.</p>

<h3>1. The old model worked \u2013 until it didn\u2019t</h3>

<p>The older version of ROI-based giving treated research as a source of usable numbers. A paper would report that a program raised earnings, improved test scores, or changed long-run outcomes; a philanthropic team would plug that estimate into a model; and out would come an expected social return. That approach brought structure into decision-making, made opportunities easier to compare, and pushed giving in a more evidence-based direction.</p>

<p>Its weakness was subtler. Over time, it encouraged people to treat a published estimate as if it were a stable fact about the world, when in reality that estimate is the product of a research design, a set of assumptions, a particular sample, a series of specification choices, and a publication process that is far from neutral.</p>

<h3>2. The real problem is not uncertainty \u2013 it is hidden uncertainty</h3>

<p>Published estimates are often much noisier than ROI models make them look. They carry sampling error, reflect researcher judgment calls, and may be shaped by selective reporting, publication bias, or the peculiarities of a specific context. When ROI models collapse all of that into one crisp number, they do not remove uncertainty. They bury it.</p>

<h3>3. AI makes this both better and riskier</h3>

<p>This is where AI changes the game. Used well, it can be an extraordinary evidence assistant. It can pull claims from papers, summarize methods, compare outcome measures, spot missing pieces in reporting, and help teams build draft proposals from far more literature than any one analyst could process alone. But speed changes the bottleneck. The central risk of AI-enabled philanthropy is not that it invents evidence out of nowhere, but that it gives weak evidence a cleaner narrative, a nicer structure, and a more persuasive tone than it deserves.</p>

<h3>4. What philanthropy needs next: a replication-centered filter</h3>

<p>That is why ROI-based philanthropy needs something between \u201cAI found supporting studies\u201d and \u201clet\u2019s fund this.\u201d Call it a replication-centric ROI test. At a minimum, that filter should ask: Can the core claim be reproduced? Does the result remain robust under reasonable changes? How confident should anyone be that it carries over to a different setting? Can the funder work with a range of plausible effects rather than one point estimate?</p>

<h3>5. The future is probabilistic, not performative</h3>

<p>Philanthropic ROI should become probabilistic by default. Instead of asking for one best estimate, teams should ask what range of impacts is actually plausible after accounting for fragility, missing evidence, and context shift. The strongest organizations in an AI proposal era will not be the ones producing the most summaries. They will be the ones using AI to widen the top of the funnel while being much stricter about what gets through the gate.</p>`,
  },
  {
    slug: "conversations-on-the-future-of-replication-1-day-workshop",
    title: "Conversations on the Future of Replication (1-day Workshop)",
    date: "2026-03-17",
    author: "Abel Brodeur",
    category: "News",
    excerpt: "Replication research has grown rapidly in recent years, but the community working on these questions remains relatively dispersed across fields. On July 18th, I4R will host a one-day workshop in Barcelona.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/03/ChatGPT-Image-Mar-17-2026-01_29_10-PM-1024x683.png",
    content: `<p>Replication research has grown rapidly in recent years, but the community working on these questions remains relatively dispersed across fields. Researchers often face similar conceptual and practical challenges, yet opportunities to discuss these issues together are still limited.</p>

<p>Let\u2019s try something new!</p>

<p>On July 18th, the Institute for Replication will host a one-day workshop in Barcelona (our home for the summer), bringing together researchers interested in reproductions and replications across the social sciences and public health. The goal of the workshop is simple: create space for discussion, idea generation, and reflection on the evolving role of reproduction and replication.</p>

<h3>A Different Kind of Workshop</h3>

<p>Unlike traditional academic conferences, this workshop will not revolve around long presentations or polished papers. Instead, the format emphasizes conversation. The day will begin with lightning talks. Participants will briefly introduce themselves, their research, and any ideas related to replication that they would like to share.</p>

<p>After that, the workshop will shift into a series of 30-minute discussion sessions. Participants will have the opportunity to propose a topic and guide a conversation around it. There is nothing to prepare: participants simply choose a topic they find interesting and facilitate an open discussion with the group.</p>

<h3>Questions Worth Discussing</h3>

<p>Participants choose the topics, but I guess the following topics will be discussed: Quality versus quantity of replications. How to scale up replication projects. How to better support replication efforts? The epistemology of replication. Incentives and credit. Funding models. Role of AI. And more (including topics that I cannot even think of right now)!</p>

<p><strong>Interested in participating?</strong> Contact me (Abel Brodeur) over the next few weeks! We look forward to the discussions.</p>`,
  },
  {
    slug: "assessing-research-using-error-carry-forward",
    title: "Assessing Research Using Error Carry Forward",
    date: "2026-03-10",
    author: "Derek Mikola",
    category: "Publishing",
    excerpt: "Error carry forward is a marking scheme for multistep, complex mathematics questions, where the dependency from previous steps makes binary schemes too coarse a measure for work quality.",
    featuredImage: "",
    content: `<p>Error carry forward is a marking scheme for multistep, complex mathematics questions, where the dependency from previous steps makes binary (correct-incorrect) schemes too coarse a measure for work quality. The basic premise is that not all errors are equal: some errors are more costly than others. Instead of a binary marking scheme, assessors may opt to give partial marks. I propose evaluating research containing coding errors in this light.</p>

<p>Research projects which contain coding errors need not be void of use but should be reviewed considering the error. Put simply, a corrected error which does not change the \u201cconclusion\u201d of the research (in a null hypothesis, statistical testing framework) is nonetheless an error. Whether the \u201cconclusion\u201d holds once correcting a coding error seems immaterial for discussing the quality of the research.</p>

<p><strong>GOOD RESEARCH = GOOD IDEAS \u00d7 GOOD INGREDIENTS \u00d7 GOOD EXECUTION</strong></p>

<p>I am supposing the combination of ideas, ingredients (data, literature, methods, etc.) and execution largely determine the quality of the research. Splitting along these three dimensions helps focus the conversation about coding errors. The presence of coding errors supposes improvement only through the execution: the research can be no worse when we correct coding errors.</p>

<p>We must keep in mind the quality of the idea and ingredients are important. A perfect codebase cannot remedy inappropriate ingredients, an unanswerable research question or unconventional ideas. If any category is deficient, the whole research suffers.</p>

<p><strong>ALL ERRORS GREAT AND SMALL</strong></p>

<p>Executions thought to matter ex ante must be done correctly; everything else can be given grace. Herein lies the error carry forward marking scheme: small execution errors don\u2019t ruin the whole; only large ones do.</p>

<p>Here is a motivating example from cooking: the preparation of a meal requires understanding what you are trying to cook (an idea or recipe), having ingredients and materials, and the execution. A meal can fail in many places. Yet, in my view, infrequent, simple mistakes (slightly not enough butter, incorrect portion sizes, too salty, etc.) are of lesser importance than inappropriate ingredients. We are likely to completely ruin a meal with larger errors (cooking too low a heat for twice the length, swapping fish for beef) than small execution errors.</p>

<p><strong>NUANCE</strong></p>

<p>Unfortunately, I have no mapping for \u201cthings which matter\u201d and those which do not. This is highly dependent on the research presented.</p>

<p>One heuristic which might prove fruitful: grace should be given if the error could be mistaken for a robustness check. Examples may include: accidental but innocuous inclusion or exclusion of some observations, slight changes in the control variables, using analogous estimators.</p>

<p>Additional examples where grace may be considered: unimportant variables mislabeled (but correctly constructed); differences in statistics attributable to rounding; anything outside the control of the research-producer.</p>

<p>Examples where I believe grace may not be considered: substantial misrepresentations of your ingredients (like collected data, deviations in used samples, incorrect scaling and construction of interpreted variables); not following your model in estimation or in presentation.</p>`,
  },
  {
    slug: "what-will-the-paper-of-the-future-look-like",
    title: "What will the paper of the future look like?",
    date: "2026-03-05",
    author: "Luna Fazio",
    category: "Research",
    excerpt: "In the course of my research, I will occasionally indulge in a session of academic archaeology — tracing references backward through time to discover conceptual origins.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/03/tower-of-babel-1024x574.png",
    content: `<p>In the course of my research, I will occasionally indulge in a session of academic archaeology — tracing references backward through time to discover conceptual origins. I enjoy this historical perspective-building exercise, while acknowledging a more straightforward motivation: observing how scholarly communication has transformed over time.</p>

<p>A key example involves a footnote from a landmark 1948 Neyman and Scott paper. The post explores how academic papers and their formats have evolved, using historical documentation as evidence. Rather than providing comprehensive analysis, the piece invites readers to consider how scholarly communication practices have shifted across decades, from mid-twentieth century publications to contemporary standards.</p>

<p>The overall narrative suggests that examining past academic work offers valuable insights into current and future directions for how researchers share findings and build upon previous scholarship.</p>`,
  },
  {
    slug: "the-vanishing-role-of-critique-in-the-american-economic-review",
    title: "The Vanishing Role of Critique in the American Economic Review",
    date: "2026-02-23",
    author: "Florian Neubauer and Jorg Ankel-Peters",
    category: "Publishing",
    excerpt: "Where Have All the Comments Gone? The figure below has been with us for several years now. It tracks how often the American Economic Review publishes formal comments.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/02/image-3.jpeg",
    content: `<p><em>Florian Neubauer and Jorg Ankel-Peters</em></p>

<h3>Where Have All the Comments Gone?</h3>

<p>The figure below has been with us for several years now. It tracks how often the <em>American Economic Review (AER)</em> publishes formal comments, i.e., papers that reassess, replicate, or challenge previously published AER articles, and it shows a pronounced decline over time. We first published an earlier version of that figure <a href="https://onlinelibrary.wiley.com/doi/full/10.1111/ecin.13222">in a paper that appeared in <em>Economic Inquiry</em></a>, studying the role of comments in the <em>AER</em> (Ankel-Peters et al. 2025). In that piece, we examined whether such comments have any effect on how those original AER articles are cited. They do not.</p>

<p>At the time the <em>Economic Inquiry</em> article came out, our data ran through 2020. We have now updated the figure to check what happened after 2020. We see that the decline has continued, down to zero published comments in 2024, and one published comment in 2025.</p>

<figure><img src="https://i4replication.org/wp-content/uploads/2026/02/image-3.jpeg" alt="Graph showing decline in AER comments over time"/></figure>

<h3>A Stable Number of Papers, a Shrinking Space for Critique?</h3>

<p>The black line in the figure shows the total number of papers published in the <em>AER</em> each year from 1980 to 2025. Except for the dip in the 1990s, this number has remained relatively consistent, hovering between 100 and 120 papers per year, with some moderate fluctuations. There is no long-run decline in publication volume and no obvious capacity constraint that would force trade-offs between article types.</p>

<p>The blue line tells a very different story. It shows the share of comments of published papers.</p>

<p>Apparently, throughout the 1980s and well into the 1990s, comments were a routine part of the journal. More than 10 percent of all <em>AER</em> publications took the form of comments \u2013 formal critiques, replications, or corrections of previously published work. In our <em>Economic Inquiry</em> paper, we documented that this share has declined considerably over time, down to 2-3 percent in the late 2010s. At the same time, the character of comments has shifted: In the 1980s, only about 20-50 percent of comments were empirical, whereas in recent years virtually all comments have been empirical, in some years even all comments. This indicates that post-publication discussion increasingly took the form of data- and evidence-based scrutiny rather than purely conceptual debate.</p>

<p>The updated data now show that the decline has continued \u2013 despite the increased awareness of the necessity for replications and broader discussions about a potential credibility crisis in the social sciences. Notably, the <em>AER</em> itself has published some of the most influential recent evidence on these issues, with studies documenting p-hacking and publication bias in economics research (Brodeur et al. 2020, 2023).</p>

<p>We still know very little about why the number of comments declined. In our <em>Economic Inquiry</em> article, we asked all AER editors since 1985 for potential editorial explanations. None reported any explicit policy change regarding comments. Their reflections instead pointed to a range of possibilities: refereeing comments can be tedious; today, comments may carry less weight in hiring and tenure decisions; authors may prefer writing new papers rather than debating existing ones; and longer, more comprehensive articles may simply offer less room for critique. Taken together, these responses suggest that according to the AER editors there is no <em>demand</em> problem, that is, the space to voice criticism has not been purposefully restricted editorially.</p>

<h3>The Decline of Comments: A Supply or Demand Problem?</h3>

<p>So, is a decline of supply driving the decline, because fewer comments are being written and submitted? The answer isn't obvious. A fuller understanding would require looking at both the supply side, i.e., why economists choose (or choose not) to write comments, and the editorial (demand) side. Our point here is to emphasize that a better understanding of these forces behind this decline is very important, and it opens avenues for future research.</p>

<p>One empirical approach would be to engage more deeply with the journal's editorial team than we did in our light-touch editor survey. Editors could provide data on submission volumes, acceptance rates, and even anonymized referee reports and rejection letters, shedding light on whether the decline reflects a drop in submissions or a stricter editorial stance. Another complementary approach would be to survey economists more broadly. Such a survey could explore why researchers choose, or choose not, to write comments, what incentives and barriers they face, and how they perceive the value of publishing formal critiques.</p>

<p>Together, these approaches could help distinguish between changes in author behavior and changes in editorial policy, providing a clearer picture of the mechanisms behind the shrinking space for critique in the AER.</p>

<p>For now, the figure mostly raises the question: is the decline a story about what economists produce, or about what journals choose to publish? Either way, it reminds us that a once-visible culture of formalized critique is quietly shrinking \u2013 and that there is more to understand about why.</p>

<h3>References:</h3>

<p>Ankel-Peters, J., Fiala, N. and Neubauer, F., 2025. Is economics self-correcting? Replications in the American Economic Review. <em>Economic Inquiry</em>, <em>63</em>(2), pp.463-485.</p>

<p>Brodeur, A., Carrell, S., Figlio, D., &amp; Lusher, L. (2023). Unpacking p-hacking and publication bias. <em>American Economic Review</em>, <em>113</em>(11), 2974-3002.</p>

<p>Brodeur, A., Cook, N., &amp; Heyes, A. (2020). Methods matter: P-hacking and publication bias in causal analysis in economics. <em>American Economic Review</em>, <em>110</em>(11), 3634-3660.</p>`,
  },
  {
    slug: "replication-games-in-secure-environments-replicating-research-with-dutch-administrative-data",
    title: "Replication Games in secure environments: Replicating research with Dutch Administrative Data",
    date: "2026-02-23",
    author: "Lenka Fiala, Jack Fitzgerald, Kasia Karpinska, Angelica Maineri",
    category: "Replication Games",
    excerpt: "Throughout the month of February 2026, 19 replicators are participating in a new edition of the Replication Games in the Netherlands, this time focused on reproducibility with restricted-access administrative data.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/02/image-300x225.png",
    content: `<p><strong><em>Intro</em></strong></p>

<p>Throughout the month of February 2026, 19 replicators are participating in a new edition of the Replication Games in the Netherlands, this time focused on one of the most pressing challenges in modern social science: reproducibility with restricted-access administrative data.</p>

<p>Co-organised by ODISSEI and the Institute for Replication, the event brought together participants from multiple institutes across the Netherlands and beyond. Divided into six teams, replicators are attempting to reproduce and stress-test findings from six papers published in top economics journals within the past five years. Replicators, who have access to the secure environment for the whole month of February 2026, gathered in Utrecht for an intensive three-day in-person hackathlon on 11-13 February.</p>

<p><img src="https://i4replication.org/wp-content/uploads/2026/02/image-300x225.png" alt="Hackathlon participants" /></p>

<p>All selected studies relied primarily on administrative microdata from Statistics Netherlands (CBS), and were accompanied by code and documentation. With <a href="https://doi.org/10.31222/osf.io/d7sqr_v2">nearly half</a> of recent top economics papers depending on restricted-use data, understanding whether \u2014 and how \u2014 these papers' findings can be independently reproduced is more important than ever.</p>

<p><strong><em>The challenge of administrative data</em></strong></p>

<p>Working with administrative data is both powerful and complex. The CBS microdata infrastructure offers rich data on the entire Dutch population for scientific research, but access takes place within a <strong>secure remote environment</strong>. That security is essential for protecting confidentiality, yet it introduces practical challenges for replication. Teams could not simply download datasets and run scripts locally. Instead, they worked within the CBS Microdata Environment, a secure remote access system managed by CBS, navigating dataset approval procedures, computing constraints, and output checking rules. The CBS Replication Games provide useful insights about opportunities and constraints of replication in secure environments. Results will also be used to inform potential infrastructural developments to facilitate the reproducibility of projects that use administrative data.</p>

<p><strong><em>Stay tuned</em></strong></p>

<p>Preliminary results and lessons learned from the CBS Replication Games will be presented at the <strong>International Population Data Linkage Network Conference 2026 (<a href="https://ipdln.org/about-ipdln/">IPDLN</a>)</strong>, taking place in <strong>Rotterdam, 13\u201316 July 2026</strong>.</p>

<p>We look forward to sharing what worked, what proved challenging, and what this means for the future of reproducible research with administrative microdata.</p>

<p><strong><em>Lenka Fiala, Jack Fitzgerald, Kasia Karpinska, Angelica Maineri</em></strong></p>`,
  },
  {
    slug: "a-researchers-guide-to-replication-packages-episode-3",
    title: "A Researcher's Guide to Replication Packages: Episode 3",
    date: "2026-02-16",
    author: "Lenka Fiala",
    category: "Publishing",
    excerpt: "Episode 3: The Return of the Code. Hooray, your paper has been accepted! As you assemble your replication package, you discover a discrepancy in Figure 2.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/02/ChatGPT-Image-Feb-13-2026-02_17_19-PM-1024x683.png",
    content: `<h3>Episode 3: The Return of the Code</h3>

<p>Congratulations on your paper's acceptance! When assembling your replication package, have your research assistant re-run all analyses. Upon inspection, you discover a discrepancy: Figure 2 doesn't match. The culprit emerges after investigation\u2014code execution order matters significantly. Whether your master file runs everything at once or processes scripts sequentially can substantially affect results. This represents a common challenge in poorly structured replication code.</p>

<h3>Your overconfidence is your weakness</h3>

<p>Never assume the code execution process is self-evident. While obvious to you after weeks of final revisions, most users encountering your code for the first time (data editors, replicators, students) will need clear guidance.</p>

<p>Ideally, provide one master file that requires minimal path adjustments. A single execution should reproduce all results: data cleaning, merging, reshaping, analysis, tables, and figures. Reality often differs: you might work with restricted datasets, rely on multiple software environments, or face computationally intensive procedures. Document everything thoroughly in your README. Number files sequentially (e.g., "0_preprocessing.R", "1_cleaning.R", "2_analysis_tables.R", "3_analysis_figures.R").</p>

<p>Example documentation approaches:</p>

<p>"Part A requires restricted-access data from [organization]. This section is commented out; Tables X and Y cannot be reproduced. Replicators with access should name the dataset partA.dta, store it in the Raw folder, and execute Part A."</p>

<p>"Data cleaning occurs in Stata using master file '1_cleaning.do,' executed first. Analysis follows in MATLAB using master file '2_analysis.m'. Auxiliary files load automatically; both files require working directory adjustments on lines 2 and 4 respectively."</p>

<p>"Master file '0_master.do' runs all cleaning and analyses. Part C takes approximately 28 hours; a post-cleaning dataset is provided in the Intermediate folder for convenience. Comment out lines 2\u2013132 to skip Part C."</p>

<h3>Data Cleaning: A Few Tips</h3>

<p>Data cleaning substantially influences results and deserves transparency.</p>

<ul>
<li><strong>Do</strong> separate data cleaning from analysis for easier navigation.</li>
<li><strong>Do</strong> comment explaining each step and its rationale (e.g., "per pre-registration, we exclude participants without current employment" or "we merge exam scores from 2022 and 2024 for each student"). This proves invaluable when unexpected results occur.</li>
<li><strong>Do</strong> verify that code performs intended functions through manual verification on manageable samples.</li>
</ul>

<h3>Analysis Code: More Tips</h3>

<p>Clarity remains paramount for analysis scripts.</p>

<ul>
<li><strong>Do</strong> link code directly to your paper via comments like "Table 4, columns 1\u20135" or "footnote 7 regarding 91% subject comprehension rates". This expedites locating specific code related to results.</li>
<li><strong>Do</strong> explain "unused" code segments. For instance, if a reviewer requested robustness testing with specific control variables and results remained stable, leave this code commented with notation: "Reviewer requested re-analysis with [control variable]; results robust to this adjustment. See lines 334\u2013337 (commented out)."</li>
</ul>

<h3>Avoiding Oopsies: A Final Tip</h3>

<p>Leaving self-directed notes in code is acceptable and often helpful, such as "TODO: verify this standard error clustering." Search for all to-do annotations before submission\u2014data editors prefer polished code.</p>

<h3>Smooth Operation</h3>

<p>Your replication code represents dialogue with your future self and others reproducing your work. Structure that code carefully; it's your best opening line to that conversation.</p>`,
  },
  {
    slug: "the-ai-replication-engine-first-experiments-and-whats-next",
    title: "The AI Replication Engine: First Experiments and What's Next",
    date: "2026-02-11",
    author: "Bruno Barbarioli",
    category: "News",
    excerpt: "In our first post, we introduced the AI Replication Engine: an autonomous system built at I4R to verify empirical research. Now we share concrete results from initial benchmarking.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/02/ai-replication-engine-header_NARROW-1024x353.png",
    content: `<p>The Institute for Replication has moved its AI Replication Engine from theoretical framework to operational testing. Previously introduced as an autonomous verification system, the project now demonstrates concrete results from initial benchmarking work.</p>

<h3>Key Experimental Findings</h3>

<p>The team evaluated three open-source language models on reproducing research from "Racial Flux and Voting Behavior," measuring performance against 16 published metrics including coefficients, R\u00B2 values, sample sizes, and standard errors.</p>

<p>Results showed significant performance variation unrelated to model scale. The smallest model (glm-4.7-flash at 8-bit quantization) achieved perfect accuracy\u2014matching all 16 metrics\u2014in approximately five minutes. Meanwhile, larger models underperformed substantially: qwen3-coder:30b exhausted its iteration limit after completing minimal comparisons, while qwen3-next:80b (80 billion parameters) failed completely, unable to resolve basic file system operations.</p>

<p>The Institute concluded that instruction-following precision and workflow management prove more critical than raw parameter count for replication tasks.</p>

<h3>Funding and Future Directions</h3>

<p>The project has submitted a SSHRC Insight Development Grant application requesting $95,000 across two years (August 2026\u2013July 2028). Proposed activities include systematic evaluation using 250+ papers from the I4R Games dataset and approximately 430 World Bank policy research documents, multi-model comparison employing zero-shot, few-shot, and fine-tuning strategies, and open-source release of code, trained weights, and benchmark datasets.</p>

<p>Preliminary results are targeted for NeurIPS 2026 submission, with toolkit availability anticipated later in 2026. The Institute invites contributions of replication data, model testing participation, and collaborative evaluation opportunities.</p>`,
  },
  {
    slug: "data-not-available-upon-request",
    title: 'Data "Not" Available Upon Request',
    date: "2026-02-02",
    author: "Ghina Abdul Baki",
    category: "Publishing",
    excerpt: 'How many times have you read a paper with the reassuring phrase: "Data is available upon request"? It sounds promising, especially if you want to reuse the dataset.',
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/02/Ghina_toppicture-1024x683.jpg",
    content: `<p>How many times have you read a paper with the reassuring phrase: "Data is available upon request"?</p>

<p>It sounds promising, especially if you want to reuse the dataset, reproduce the findings, or explore it out of curiosity (even just for fun). Just like any motivated researcher, the first thing you would do is email the corresponding author asking whether the data can be shared. If you are too ambitious, you might politely ask for the full replication package: data and code.</p>

<p>Then you wait. You refresh your inbox. Days pass. Weeks pass. Months pass. And your inbox stays empty.</p>

<p>At some point, you start questioning yourself: <em>Did I read that statement correctly?</em></p>

<p>It turns out that the more we encountered this pattern, the clearer it became that "<em>available upon request</em>" may sometimes translate to something else in practice: "<em>not available upon request</em>." This pattern is consistent with prior evidence from psychology and economics, showing that authors often do not share data or supplementary materials even when papers claim they are available upon request (Hussey, 2023; Krawczyk &amp; Reuben, 2012).</p>

<h3>To what extent is research on tropical diseases transparent and credible?</h3>

<p>This has also been our experience in a project focusing on research on tropical diseases. In our previous blog post, <em>"The Reproducibility Gap in Tropical Disease Research,"</em> we introduced our ongoing project aiming to examine the transparency and credibility of published research in this area.</p>

<p>Our central question is simple: <em>To what extent is research on tropical diseases transparent and credible?</em></p>

<p>Our project is not just an intellectual exercise. Concerns about restricted access and weak data-sharing norms have been raised across other health-related research areas as well, where "available upon request" is increasingly seen as insufficient for reproducibility and scientific progress (Langille et al., 2018). In particular, research on tropical diseases often relies on clinical trials, randomized controlled trials, and field experiments, all of which are costly and time intensive. This work is sometimes funded through research grants or from donors who care about saving lives. More importantly, public health policies and interventions, including vaccines and treatments, are often designed and implemented based on this evidence. The impact of this research is not only theoretical, but also real. That is why it is critical to know whether these decisions are based on accurate and trustworthy foundations.</p>

<p>In our sample, we identified 553 causal and interventional studies published in leading public health and general-interest journals. Out of these, only 23 studies provided full replication packages. The remaining studies were missing data, code, or both.</p>

<p>As a reminder, replication materials were unavailable under one of several common scenarios:</p>

<ol>
<li>Only data (or, in less common cases, code) was provided</li>
<li>The paper explicitly stated the data were "available upon request"</li>
<li>A link to replication materials was provided, but did not work, or did not include what was promised</li>
<li>The paper referenced supplementary materials, but no replication package was attached</li>
<li>The availability of replication materials was unclear (unknown)</li>
<li>Data were restricted and could not be shared</li>
</ol>

<p>For all studies where access <em>might</em> have been possible (i.e., categories 1\u20135), we decided to follow up directly with corresponding authors. The highest hopes we had were for categories 1, 2, and 3, where replication materials seemed most likely to be shared. However, we put our hopes aside and emailed authors across all (the first) five categories. That left us with 448 studies requiring outreach.</p>

<h3>The reality slap</h3>

<p>We sent 448 emails but received 9 replies. That is a response rate of just 2%. Here, by "reply", we simply mean <em>a reply</em>. We are abstracting from whether it was positive or negative in terms of sharing the replication package.</p>

<p>What struck us most was not only the low response rate, but, in fact, <em>who</em> responded. None of the replies came from papers that explicitly stated the data were "available upon request," or from papers that provided data without the code, or from papers that provided broken links to replication materials. <em>In brief, none of the responses came from exactly the cases where we would most expect replication package access to be feasible.</em></p>

<h3>What does this mean?</h3>

<p>At the very least, this is a red flag.</p>

<p>When research has serious implications for public health, researchers, in principle, should not have to rely on unanswered emails to reproduce or replicate published evidence. More broadly, this should not be the norm in any scientific field. Many explanations may exist for the low response rate: limited time, lost files, unclear responsibilities for sharing, data governance concerns, or even concerns about what reproduction and replication attempts might reveal, or \u2026</p>

<p>Regardless of the reason, the outcome is the same: access fails in practice. And that brings us back to the question at the heart of this project:</p>

<p><strong>To what extent is research on tropical diseases transparent and credible?</strong></p>

<p><em>Stay tuned!</em></p>

<h3>References</h3>

<p>Hussey, I. (2025). Data is not available upon request. <em>Meta-Psychology</em>, <em>9</em>.</p>

<p>Krawczyk, M., &amp; Reuben, E. (2012). (Un) available upon request: field experiment on researchers' willingness to share supplementary materials. <em>Accountability in Research</em>, <em>19</em>(3), 175-186.</p>

<p>Langille, M. G., Ravel, J., &amp; Fricke, W. F. (2018). "Available upon request": not good enough for microbiome data!. <em>Microbiome</em>, <em>6</em>(1), 8.</p>`,
  },
  {
    slug: "me-and-codex-vs-the-world",
    title: "Me and Codex Vs the world",
    date: "2026-01-26",
    author: "Juan Posada Aparicio",
    category: "Publishing",
    excerpt: "I used to believe research had a speed limit. Not because the questions weren't interesting, but because the technical overhead of accessing, processing, and analyzing data imposed real constraints.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/01/juanvtheworld.png",
    content: `<p>I used to believe research had a speed limit. Not because the questions weren't interesting, but because the technical overhead of accessing, processing, and analyzing data imposed real constraints.</p>

<p>During my PhD, I spent weeks acquiring and processing NASA satellite weather data\u2014a project requiring extensive work just to access, understand, and clean the dataset before analysis could begin.</p>

<p>Over time, this reality shaped my research approach. I found myself filtering curiosity through feasibility, asking whether a project justified the engineering burden required to access and implement it.</p>

<p>Recently, I experimented with delegating coding tasks to Codex while maintaining research design and validation responsibilities. When facing a remote-sensing problem similar to my earlier NASA challenge, I documented requirements in plain language and delegated implementation.</p>

<p>The results surprised me: what previously required approximately one week compressed into a morning task. The pipeline existed complete with retrieval logic, cleaning steps, and clear structure for inspection.</p>

<p>Beyond speed improvements, this shift fundamentally changed what I consider feasible within a single day. Technical limitations no longer constrain research design. Friction between intention and execution decreased dramatically. Work shifted toward specification\u2014defining goals precisely\u2014rather than implementation typing. Debugging moved from syntax-focused to assumption-focused work.</p>

<p>Lower friction enabled exploration. I could pursue more ambitious data sources and workflows without dedicating months to infrastructure.</p>

<p>Codex reduced bottlenecking caused by "setup, boilerplate, and format wrangling," creating space for higher-value activities: question selection, test design, careful validation, and clear communication. The essential change: what became achievable shifted noticeably in my estimation.</p>`,
  },
  {
    slug: "a-researchers-guide-to-replication-packages-episode-2",
    title: "A Researcher's Guide to Replication Packages: Episode 2",
    date: "2026-01-19",
    author: "Lenka Fiala",
    category: "Publishing",
    excerpt: "Data Strikes Back. The Importance of Being Earnest. It's Friday afternoon and your PhD student has just sent you an excited email that they finished the first round of data collection.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2026/01/ChatGPT-Image-Jan-15-2026-07_58_19-PM-1024x683.png",
    content: `<h3>Data Strikes Back</h3>

<h3>The Importance of Being Earnest</h3>

<p>It's Friday afternoon and your PhD student has just sent you an excited email that they finished the first round of data collection at the other side of the world. They have sent you a link to a (secure!) data repository so that you can have a look.</p>

<p>You open the link to discover an Excel sheet, "raw_data_wave1.xls". As you scroll down, you notice multiple blanks for questions subjects have refused to answer. "That's odd," you think, since you remember quite clearly programming the software to code missing values as -999. Then you notice a couple of subjects giving catastrophic self-evaluations of happiness and well-being. Are these people from the region that was recently flooded? That would make a lot of sense. As you go to check their location, you see that a string variable recording their city was replaced by a numeric code. When was this coded? Was a different version of the survey implemented? You are starting to panic.</p>

<p>Upon seeing a redacted string entry that would have presumably identified the respondent, you realize what is going on: Your PhD student already pre-processed the data, removing all personally identifiable information, recoding missing values, and encoding strings. That is why this file does not correspond to your survey anymore. Only problem: The actual raw data is nowhere to be found, and neither is the processing code.</p>

<p>This is not an uncommon scene in research. Somewhere between enthusiasm and tidiness, the link between raw data and results can quietly vanish, making reproduction of results impossible. Well, it's time to have "the talk" about responsible data processing.</p>

<h3>Three Stages of Data</h3>

<p>Broadly, data come in three stages: Raw, intermediate/processed, and final/clean.</p>

<p>We typically understand "raw" data as data directly from a source before any processing took place. For example, if you run a survey using an online platform, the downloaded .csv or .xls file would be considered raw. If you download country statistics from the OECD website, that file would be considered raw.</p>

<p>Understandably, some raw files cannot be shared publicly in replication packages because they contain sensitive and identifiable information about people (such as medical histories, exact locations including IP addresses, contact information, \u2026). To include a subset of these files in your replication repository, it is necessary to remove or redact the relevant variables. Note however that sometimes, a part of the code that does this cleaning cannot be shared either because it mentions the information that should be redacted or dropped.</p>

<p>A good practice is thus to keep the original raw file securely stored together with any data cleaning that cannot be made public (e.g., in your university's recommended repository), and have a pre-processed file that only drops the necessary variables while not being modified in any other way as a starting point for all other data cleaning and analysis. This file is then an "intermediate" file: It has been modified, but it is (typically) not the final dataset used to arrive at results.</p>

<p>Of course, when dealing with many different data sources, it is common to have multiple stages of intermediate files as we merge, reshape, and clean our data. While it is often helpful to store these in-between steps (especially if some data processing is very computationally time-consuming), it is strictly speaking not necessary as long as the original files and the entire corresponding processing code are available, since all in-between steps can be easily re-created.</p>

<p>That leads us to the final stage: The "clean", ready-to-use dataset that is needed to run the analysis. It is generally a good idea to provide this final dataset in the replication package so that researchers interested in reproducing the main result can easily do so (again, especially when the initial data processing takes a lot of time).</p>

<h3>Example</h3>

<p>Let's go back to our PhD student. Ideally, the student would have done the following:</p>

<ol>
<li>Stored the original, "as downloaded", dataset in a folder called "Raw". Made a note that this folder should not be shared publicly because it contains some personally identifiable information.</li>
<li>Wrote a code that removes the personally identifiable information (names, exact locations, bank account numbers, government ID numbers, phone numbers, etc.). If the code can be written such that it does not reveal this information (e.g., only drops variables without redacting specific passages of text), the code can be shared publicly and stored in a folder "Code". A good name for the code could be "0_initial_PII_removal.do".</li>
<li>Saved a pre-processed dataset in a folder called "Intermediate", and made a note that this dataset is a starting point for further processing. A good name for this dataset could be "0_intermediate_noPII.dta".</li>
<li>Continued processing the dataset, e.g., replacing missing values of "-999" with actual missings and storing the code (e.g., "1_data_cleaning.do") and resulting dataset (e.g., "1_intermediate_preliminary_cleaning.dta") in the "Code" and "Intermediate" folders.</li>
<li>Noted everything in a (preliminary) Readme file to make it obvious to themselves, all co-authors (and data editor later).</li>
</ol>

<h3>Who Cares?</h3>

<p>Why does it matter that we know whether a file is raw or not? Why build an entire structure to follow the dataset over its "lifetime"? Three reasons:</p>

<ol>
<li>After the initial investment, it makes your (=the author's) life much easier. When you realize some processing was done incorrectly, it is easy to go back and re-run only the portion of files that are affected. It is likewise easy to explain to the data editor at a journal what they need to do to reproduce your analysis, which can prevent some unnecessary back-and-forth.</li>
<li>It enhances transparency, which isn't just a moral stance but a strategic advantage: Others can verify what has been done (thus giving you credibility), build on your work (giving you citations), or refine or correct your results in case of mistakes or new developments (which might be initially unpleasant, but really is a win for science). Finally, journals and funding agencies increasingly expect clear documentation of data provenance, so adopting this structure early saves you a lot of pain later.</li>
<li>Transparency allows you to verify data integrity that you would not have been able to verify otherwise. Think back to our example: Suppose in the initial data cleaning, the PhD student accidentally replaced a couple of non-missing values into missing ones. If no record of this cleaning exists, and there is no original raw file to compare to, how would you know that the data file you are working with is incorrect? (Spoilers: you wouldn't.)</li>
</ol>

<h3>I Want that Data, Not Excuses</h3>

<p>In the end, good data practices aren't about perfection; they're about traceability. When every dataset has a clear origin, when every transformation is scripted and documented, and when sensitive material is handled responsibly, reproduction stops being a burden.</p>

<p>Future you, your co-authors, reviewers, replicators, and that one PhD student trying to build on your work will all appreciate being able to see the full data story, not just the final five minutes.</p>`,
  },
  {
    slug: "research-inconsistency-and-coding-errors",
    title: "Research Inconsistency and Coding Errors",
    date: "2026-01-13",
    author: "Derek Mikola",
    category: "Publishing",
    excerpt: "I4R has found research discrepancies -- the description of the analysis in the manuscript does not match the logic of the programming scripts evaluated on data provided.",
    featuredImage: "",
    content: `<p>Research inconsistencies are defined as mistakes, deviations from, or misrepresentations of the process taken when producing research as understood by its intended audience.</p>

<p>I4R has primarily focused on reproduction and assessing how a manuscript's data analysis corresponds to said manuscript. The organization investigates replication folders and additional materials to better understand this correspondence. Coding errors encountered during this work are discussed as research inconsistencies.</p>

<p>These inconsistencies are not limited to empirical work but arise across all research fields, including logic-based work like mathematics and essays that may misrepresent others' ideas.</p>

<p>A critical distinction: research inconsistencies need not change research conclusions to be considered inconsistencies. They are simply characteristics of research materials. Additionally, they need not be fraudulent\u2014they can be mistakes or occur randomly.</p>

<h3>Defining the Scope of Research</h3>

<p>Research projects typically include the published manuscript, accompanying materials the manuscript builds upon (data and code), and materials it references (appendices, pre-analysis plans). A practical minimum includes these three components, though case-by-case materials like conference presentations or earlier drafts may warrant evaluation.</p>

<h3>Multiple Inconsistencies</h3>

<p>Research projects need not be uniquely consistent due to interplay between multiple components that may be mutually exclusive while affecting the same materials. This creates the challenge of determining consistency "relative to what?"</p>

<h3>Frames of Reference</h3>

<p>Research components can theoretically be adjusted, but written work is typically evaluated relative to pre-analysis plans or published manuscripts, which are generally considered fixed. Other components like scripts or code might be made consistent instead.</p>

<h3>Types of Errors</h3>

<p><strong>Syntax Errors:</strong> These occur when software structure or grammar is incorrect, usually preventing programs from running. They're rarely found in published research requiring reproducible statistical output.</p>

<p><strong>Logic/Semantic Errors:</strong> Scripts fail to fulfill intended purposes despite having correct syntax, understandable only with additional context about objectives.</p>

<p><strong>Research Discrepancy:</strong> This occurs when manuscript descriptions don't match programming script logic evaluated on provided data\u2014where the manuscript's logic isn't executed in analysis.</p>

<h3>Non-Examples of Research Inconsistencies</h3>

<p><strong>File Path Issues:</strong> Localized directory problems requiring researchers to adjust paths for their machines aren't viewed as deficiencies.</p>

<p><strong>Versioning Difficulties:</strong> Software and package version challenges are expected when using open-source languages like Python and R.</p>

<p><strong>Transcription Errors:</strong> Minor rounding or typo inconsistencies between published exhibits and program output are generally accepted.</p>

<h3>Distinguishing Research Discrepancy from Research Inconsistency</h3>

<p>A research discrepancy\u2014where manuscript descriptions don't match programming logic\u2014is a subset of research inconsistencies. Multiple ways exist for projects to be inconsistent, but only one way defines a research discrepancy.</p>`,
  },
  {
    slug: "i4r-in-2025-a-year-of-growth-games-ai-and-new-frontiers-in-research-credibility",
    title: "I4R in 2025: A Year of Growth, Games, AI, and New Frontiers in Research Credibility",
    date: "2026-01-01",
    author: "Abel Brodeur",
    category: "News",
    excerpt: "As 2025 wraps up, we're thrilled to share a snapshot of the Institute for Replication's most meaningful milestones spanning community events, innovative tools, and expanded research.",
    featuredImage: "",
    content: `<p>As 2025 wraps up, the Institute for Replication shares major milestones spanning community events, innovative tools, and expanded research scope. The organization emphasizes that this year centered on broadening research credibility impact, fostering interdisciplinary collaborations, and making replication accessible and forward-thinking.</p>

<h3>Public Health, Deforestation and Early-Life Intervention</h3>

<p>A significant thematic initiative focused on reproducing public health and environmental research, particularly studies examining deforestation, early-life interventions, and tropical disease. Led by co-chair Jorg Ankel-Peters, these mass reproduction efforts target reproducibility of evidence informing health and environmental policy. Recent blog findings highlighted critical replication package gaps in tropical disease and intervention studies, underscoring transparency's importance for research driving real-world decisions.</p>

<h3>1300 Researchers Across 29 Replication Games</h3>

<p>The organization hosted 29 replication games with over 1,300 participating researchers globally. These collaborative events demystify replication, build coding competency, and generate co-authored meta-research outputs.</p>

<h3>The AI Replication Engine</h3>

<p>A notable development involves an intelligent system autonomously assessing reproducibility, identifying coding errors, and testing robustness using advanced language model architecture. This advancement aims to scale replication beyond manual workflows, democratizing rigorous verification across disciplines. The organization plans early-to-mid 2026 launch. The team also released their inaugural AI replication paper examining human-only, AI-assisted, and AI-led team approaches to assessing research reproducibility.</p>

<h3>GDRI Investigation</h3>

<p>From February through July 2025, the institute published investigation results examining research using Global Development &amp; Research Initiative Foundation data, reproducing multiple studies and documenting various data irregularities resulting in retractions and numerous withdrawn or conditionally accepted submissions.</p>

<h3>Economic Inquiry Special Issue</h3>

<p>A collaborative effort with Economic Inquiry culminated in a curated special issue emphasizing replication, robustness, and meta-scientific practices, with a second issue forthcoming.</p>

<h3>New Research Scientists</h3>

<p>The organization welcomed Lenka Fiala and Ghina Abdul Baki as research scientists, strengthening capacity across replication, meta-research methodology, and public health investigation.</p>

<h3>New AI Games</h3>

<p>Building on traditional replication games, 2025 introduced AI-oriented versions where teams leveraged AI tools and inquiry lines to enhance replication workflows, exploring how human and artificial intelligence capabilities complement rigorous research verification.</p>

<h3>MAER-Net Conference in Ottawa</h3>

<p>The institute played a central role at the 2025 MAER-Net Colloquium in Ottawa, featuring discussions around AI, methodological advancement, and recognition of Abel Brodeur with the Founder's Medal for meta-science and reproducibility contributions.</p>

<h3>Launching I4R Fellows</h3>

<p>Late 2025 saw the opening of applications for a Research Fellows program recognizing active community contributors, offering publication opportunities, meta-research collaboration, and deepened engagement with organizational missions.</p>

<h3>A New Website</h3>

<p>A redesigned website consolidates replication resources, event schedules, blog insights, and research outputs into an accessible global community hub.</p>

<h3>Looking Ahead</h3>

<p>The organization characterizes 2025 as building, testing, and connecting, establishing foundations for increasingly transparent and credible research. Thousands of hands-on reproductions, AI innovations, and global research convocations mark replication science advancement. The organization expresses gratitude to contributors and anticipates 2026 offering expanded tools, collaborations, and research verification opportunities.</p>`,
  },
  {
    slug: "where-papers-go-before-and-after-the-journal-of-human-resources-or-why-a-desk-rejection-is-not-a-bad-signal",
    title: "Where Papers Go Before (and After) the Journal of Human Resources: Or Why a Desk-Rejection is not a Bad Signal",
    date: "2025-12-16",
    author: "Abel Brodeur",
    category: "Publishing",
    excerpt: "Economists like to think of peer review as a gatekeeper of quality. It's a slow but essential mechanism separating publishable ideas from the rest.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/blog_abel-1024x433.png",
    content: `<p>Economists view peer review as a quality gatekeeper\u2014a slow but essential mechanism separating publishable ideas from the rest. However, the gatekeeping function may not be as effective as assumed. In the paper "Unpacking p-Hacking and Publication Bias," researchers examined manuscript trajectories through every stage at one prominent field journal: the Journal of Human Resources (JHR). A secondary finding revealed interesting patterns about where papers go before and after submission.</p>

<h3>The "Before" Story</h3>

<p>Applied microeconomists typically aim high initially, often submitting first to <em>AEJ: Applied</em>, <em>AER</em>, or <em>QJE</em>. After these attempts fail\u2014which they usually do\u2014top field journals like JHR become secondary targets. By the time papers reach JHR, they have already experienced one or two rejection cycles elsewhere.</p>

<h3>The "After" Story: Desktop Rejections</h3>

<p>Tracking rejected JHR manuscripts through Google Scholar and RePEc, researchers discovered approximately 60 percent of rejected papers eventually published elsewhere. Remarkably, the publication rate was nearly identical regardless of rejection type: desk-rejected papers had a 58 percent publication rate, while those rejected after peer review achieved 60 percent.</p>

<p>If peer review functioned as a powerful sorting mechanism, significant differences between these categories would be expected. Instead, manuscript fates resembled "a coin toss rather than a merit filter." Desk-rejected papers had comparable success to those receiving detailed reviewer feedback.</p>

<p>Desktop rejections offered one advantage: speed. Rather than awaiting months of feedback, authors could resubmit elsewhere quickly.</p>

<h3>Job Market Papers</h3>

<p>Approximately 40 percent of rejected manuscripts never achieved publication. Many were job market papers (JMPs)\u2014flagship projects for early-career economists that typically appear once on CVs before disappearing.</p>

<p>Supporting research examined 150 job market candidates' CVs and websites. Results indicated only 20 percent of JMPs achieved publication, while 11 percent reached revision stage. Nearly 70 percent showed no signs of reaching revision or publication, despite their centrality to hiring decisions. While some eventually publish 5-10 years post-PhD, realistically most remain unpublished.</p>

<h3>The Unpublished Graveyard</h3>

<p>A critical invisible factor exists: papers never submitted initially. Among surveyed applied microeconomists, approximately 30 percent acknowledged abandoning research projects or avoiding submission following null results. This behavior fundamentally shapes the research record.</p>

<p>Combining these statistics reveals an uncomfortable truth: typical economics papers face high mortality rates regardless of peer review status. The publication graveyard contains both working papers never published and studies never leaving researchers' computers.</p>

<h3>Advice for Early-Career Economists</h3>

<p>Young economists shouldn't worry excessively about desktop rejections. Simply submit elsewhere and thank editors for avoiding lengthy review processes!</p>`,
  },
  {
    slug: "dont-panic-a-researchers-guide-to-replication-packages-episode1",
    title: "Don't Panic: A Researcher's Guide to Replication Packages",
    date: "2025-12-08",
    author: "Lenka Fiala",
    category: "Publishing",
    excerpt: "Episode 1: A New README. Who Needs a README? Imagine coming across a really cool paper in a top-tier journal -- the kind you wish you'd written yourself.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/11/cover_lenkablog-1024x489.png",
    content: `<h3>Episode 1: A New README</h3>

<h4>Who Needs a README?</h4>

<p>Imagine discovering an exceptional paper in a top-tier journal\u2014the kind you wish you'd written yourself. You download the replication package eagerly, only to find chaos: folders with cryptic names like "Vr_d_preliminary4" and "Xkj_bbr9," each containing datasets and code files.</p>

<p>After an hour of searching, you locate what appears to be the master code file: "master_v2_corrected_final_final.do." Hours pass fixing broken paths, downloading custom functions, and reading unsettling code notes ("fix this later when we have the latest file," "who did this?"). The code runs for hours, then breaks\u2014requiring an input file missing from the folder. You desperately search for a README file. None exists.</p>

<p>This common scenario illustrates why README files matter tremendously for research reproducibility.</p>

<h4>Contents of a README</h4>

<p>A quality README functions like an experienced tour guide, directing you efficiently while highlighting important information and alerting you to necessary preparations. Consider these essential components:</p>

<p><strong>Step 1: What is in the Package</strong></p>

<p>Effective READMEs explain file contents meaningfully, not generically. Rather than stating "all necessary files are contained here," specify purposes and relationships: "Study protocols and IRB approvals are in Documents; raw survey data is in Raw; cleaned data is in Input. Code files are numbered sequentially in the Code folder."</p>

<p><strong>Step 2: How to reproduce results</strong></p>

<p>Present instructions as a detailed recipe:</p>
<ul>
<li>Required software versions</li>
<li>Necessary custom adjustments and path changes</li>
<li>Execution sequence and dependencies</li>
<li>Runtime estimates and hardware specifications</li>
<li>Known software issues or requirements</li>
</ul>

<p><strong>Step 3: What is the data we are dealing with</strong></p>

<p>For publicly available data, document origins, processing status, and provide data dictionaries. When data cannot be shared publicly, explain access procedures, formal requirements, and IRB considerations. Use institutional contact information rather than personal emails, ensuring longevity. For partially shareable data, clarify what's withheld and access conditions.</p>

<p><strong>Step 4: Output</strong></p>

<p>Describe generated outputs (figures, tables) and setup requirements. Map outputs to paper results: "Figure 1 comprises four panels created by analysis_part1.do, labeled Fig1a through Fig1d."</p>

<p><strong>Step 5: Anything else we need to know?</strong></p>

<p>Consider including: research summaries, citation guidelines, availability for replication assistance, codebooks, and supporting materials (randomization code, survey instruments, consent forms, experiment logs documenting deviations).</p>

<h4>Final Thoughts</h4>

<p>Quality READMEs transcend basic replication guidance. They demonstrate professionalism, transparency, and commitment to scientific integrity\u2014a modest investment yielding substantial credibility and impact returns.</p>

<p>The forthcoming episode, "The Data Strikes Back," explores data organization and description.</p>`,
  },
  {
    slug: "the-reproducibility-gap-in-tropical-disease-research",
    title: "The Reproducibility Gap in Tropical Disease Research",
    date: "2025-12-01",
    author: "Ghina Abdul Baki",
    category: "Publishing",
    excerpt: "Tropical diseases remain one of the biggest global health challenges of our time. They hit low- and middle-income countries hardest, draining public health systems.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/blog_tropical_cover-1.png",
    content: `<p>Tropical diseases remain one of the biggest global health challenges of our time. They hit low- and middle-income countries hardest, draining public health systems, slowing economic growth, and deepening inequality. For decades, policymakers and donors have poured resources into interventions, vaccines, medicines, and prevention campaigns, all backed, at least in theory, by scientific evidence.</p>

<p>But is a big share of that evidence credible?</p>

<p>That's the question we're exploring in a new project at the Institute for Replication (I4R): how credible, transparent, and reproducible is research on tropical diseases?</p>

<h3>Step 1: Setting the Frame</h3>

<p>We started with a simple decision: focus on studies published between 2015 and 2024. Why? Because reproduction is a lot easier when authors are still reachable, and data hasn't vanished into old hard drives. It also builds on earlier lessons from a previous collaboration with GiveWell: contacting authors of older studies often leads to dead ends.</p>

<h3>Step 2: Finding the Studies</h3>

<p>We went digging through major journals in public health, economics, and general science, think <em>International Journal of Epidemiology</em>, <em>Lancet Public Health</em>, <em>BMJ Global Health</em>, <em>Clinical Infectious Diseases</em>, and top field journals. Using Scopus, we searched for diseases like malaria, dengue, leishmaniasis, schistosomiasis, and Zika virus, among others.</p>

<p>The tally? 9,562 articles:</p>
<ul>
<li>8,230 in public health journals,</li>
<li>141 in economics journals,</li>
<li>1,191 in general interest journals like <em>Nature/Science</em>.</li>
</ul>

<h3>Step 3: Narrowing Down to What Matters</h3>

<p>We weren't interested in everything, only causal or interventional studies, as these would matter the most for policymakers and donors. That means:</p>
<ul>
<li>Randomized trials or quasi-experimental designs (DiD, RD, IV, event studies),</li>
<li>Studies testing interventions like vaccines, supplements, policies, or programs.</li>
</ul>

<p>We filtered out studies just investigating disease burden (as they do not involve human-directed interventions), meta-analyses, systematic reviews, and animal-only trials. After several rounds of classification checks, we were left with 598 studies: 553 in non-economic (public health journals + general interest journals) and 45 in economic journals.</p>

<h3>Step 4: How Open Is the Evidence?</h3>

<p>Here's where things get interesting, and a bit worrying!</p>

<p>Among 553 "non-economic" studies:</p>
<ul>
<li>Only 19.3% made their dataset public, but with the vast majority of these not including the replication codes.</li>
<li>Nearly half (45%) had a "supplementary" section, but no actual data or code appended.</li>
<li>Another 30% either restricted access, had broken links, or had no mention at all of data availability.</li>
</ul>

<p>Among the 45 economic studies, the picture is better but not perfect:</p>
<ul>
<li>21 out of 45 provided full replication packages.</li>
<li>15 didn't mention data availability at all.</li>
</ul>

<p>In short, 448 out of 553 non-economic studies and 21 out of 45 economic studies require author follow-up to obtain full replication packages (that is, either the data or code was missing in this case).</p>

<h3>Why This Matters</h3>

<p>It is one thing to debate significance level and effect sizes. It is another when one cannot even check the underlying data. When evidence on tropical diseases, which guides billions in health spending, cannot be reproduced, credibility suffers.</p>

<p>And this is not just about academic niceties. A missing replication package can mean:</p>
<ul>
<li>Slower policy response,</li>
<li>Wasted resources,</li>
<li>Fewer opportunities to build on previous work.</li>
</ul>

<h3>The Road Ahead</h3>

<p>Our next step is ambitious but clear:</p>
<ol>
<li>Contact authors to fill the replication gaps.</li>
<li>Test reproducibility and robustness directly.</li>
<li>Share results transparently.</li>
</ol>

<p>Stay tuned!</p>

<p>Ghina Abdul Baki</p>`,
  },
  {
    slug: "the-ai-replication-engine-automating-research-verification",
    title: "The AI Replication Engine: Automating Research Verification",
    date: "2025-11-25",
    author: "Bruno Barbarioli",
    category: "News",
    excerpt: "Bringing Transparency and Trust to Empirical Research. At the Institute for Replication (I4R), we are developing an intelligent system designed to autonomously verify empirical research.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/image-6.png",
    content: `<h3>Bringing Transparency and Trust to Empirical Research</h3>

<p>At the Institute for Replication (I4R), the organization is developing an intelligent system designed to autonomously reproduce, verify, and evaluate empirical research to achieve scalable and accurate verification.</p>

<h3>How It Works</h3>

<p>The system operates through three specialized AI agents:</p>

<ul>
<li><strong>Reproducibility Agent</strong> \u2013 Re-executes research code and compares outputs to published results</li>
<li><strong>Error Detection Agent</strong> \u2013 Examines code and documentation for methodological issues</li>
<li><strong>Robustness Agent</strong> \u2013 Tests result stability through alternative models and data treatments</li>
</ul>

<h3>Powered by Data and Advanced AI</h3>

<p>The system draws from three primary datasets: I4R Games Data (250 replication studies), World Bank Research Papers, and a Crowd-Sourced Coding Error Dataset launching Q4 2025. It utilizes large language models including Llama 4, Qwen 3, GPT-5, and Claude.</p>

<h3>Why It Matters</h3>

<p>The initiative addresses a critical gap: "Reproducibility is the foundation of credible science, yet verifying results manually can take weeks." The Engine enables researchers, editors, and policymakers to assess reliability instantly, detect coding issues preemptively, and explore result robustness.</p>

<h3>Next Steps</h3>

<p>Large-scale testing will commence with combined datasets, followed by an open-source toolkit release for broader research community adoption.</p>`,
  },
  {
    slug: "i4r-research-fellows",
    title: "I4R Research Fellows",
    date: "2025-11-04",
    author: "Derek Mikola",
    category: "News",
    excerpt: "The Institute for Replication (I4R) is pleased to open applications for our Research Fellows program, recognizing active community contributors.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/11/i4rlogo-1-1024x254.png",
    content: `<p>The Institute for Replication (I4R) is pleased to open applications for its Research Fellows program.</p>

<p>Research fellows will have their name and affiliation displayed on the organization's About Us page, with plans to eventually include photos and personal webpage links.</p>

<h3>Benefits of Membership</h3>

<p>Fellows can publish working papers through I4R's discussion papers series and receive updates on organizational developments. This includes tracking how their contributions influence meta papers and journal submissions, plus collaborative research opportunities.</p>

<p>Participants may list the fellowship in their curriculum vitae or resume for presentations and publications, using the provided disclaimer.</p>

<h3>Eligibility Requirements</h3>

<p>Applicants must have previously contributed to I4R initiatives through one of these activities:</p>

<ul>
<li>Participated in Replication Games with a submitted Replication Report</li>
<li>Published a Discussion Paper in the I4R Discussion Papers Series</li>
<li>Hosted or organized a Replication Games event</li>
</ul>

<h3>Application Process</h3>

<p>Applications are available at: <a href="https://www.surveymonkey.ca/r/T3BKM8M">https://www.surveymonkey.ca/r/T3BKM8M</a></p>

<p>Submitted applications will be reviewed and verified by I4R staff within weeks of submission.</p>

<p><strong>Disclaimer Note:</strong> Authors are required to include: "The views represented in this [work] are expressed solely by us and do not necessarily represent the Institute for Replication."</p>`,
  },
  {
    slug: "summarizing-dereks-too-fast-too-fun-european-replication-games",
    title: "Summarizing Derek's Too-Fast, Too-Fun European Replication Games",
    date: "2025-10-31",
    author: "Derek Mikola",
    category: "Replication Games",
    excerpt: "Many thanks to the local organizers for their tremendous help. We hope to see you at events in the future! Five European replication game events documented.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/IMG_2653_short-1024x397.jpg",
    content: `<p>Many thanks to the local organizers for their tremendous help. We hope to see you at events in the future! Interested in hosting a replication games? Contact us at instituteforreplication@gmail.com. We are now looking to fill our 2026 calendar.</p>

<h3>Bordeaux, Nouvelle-Aquitaine, France</h3>
<p>Date: Sunday, August 24th</p>
<p>Organizer: Gemma Prunner-Thomas (European Economics Association)</p>
<p>Attendance: 22 participants reproducing 4 papers</p>
<p>Notable moment: Electronics malfunctioned until midday</p>
<p>Local cuisine: Dunes blanches, mussels with fries, fresh oysters</p>

<h3>Galway, Connacht, Ireland</h3>
<p>Date: Friday, September 26th</p>
<p>Organizers: John Cullinan and Matthew Collins (CERIS, University of Galway)</p>
<p>Attendance: 25 participants reproducing 6 papers</p>
<p>Notable moment: Deep discussions about robustness checks with groups</p>
<p>Local cuisine: Guinness</p>

<h3>Berlin, Brandenburg, Germany</h3>
<p>Date: Tuesday, September 30th</p>
<p>Organizer: Jan Marcus (Freie Universit\u00E4t Berlin)</p>
<p>Attendance: 57 participants reproducing 16 papers</p>
<p>Notable moment: Navigating three floors with inconsistent layouts</p>
<p>Local cuisine: D\u00F6ner kebab</p>
<p>Additional thanks to Florian Neubauer (RWI)</p>

<h3>Paris, \u00CEle-de-France, France</h3>
<p>Date: Friday, October 3rd</p>
<p>Organizer: Gloria Gonzalez-Curto (French Network for Reproducible Research)</p>
<p>Attendance: 23 participants reproducing 5 papers</p>

<h3>Lyon, Auvergne-Rh\u00F4ne-Alpes, France</h3>
<p>Date: Thursday, October 9th</p>
<p>Organizers: Mathieu Couttenier and Vincent Bagilet</p>
<p>Attendance: 36 participants reproducing 8 papers</p>
<p>Notable meal: Caramelized onion and herbs flatbread</p>`,
  },
  {
    slug: "the-australian-new-zealand-replication-tour",
    title: "The Australian & New Zealand Replication Tour",
    date: "2025-10-30",
    author: "Juan Posada Aparicio",
    category: "Replication Games",
    excerpt: "Call it a homecoming. Australia is where I learned to think like a researcher and to doubt like a scientist. I did my PhD in Perth, at the University of Western Australia.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/juangames-1.jpg",
    content: `<p>Call it a homecoming. Australia is where I learned to think like a researcher and to doubt like a scientist. I did my PhD in Perth, at the University of Western Australia, and a piece of my life stayed there \u2013 quite literally: a friend still has a small box of my jackets and shirts in his storage room. I left in December 2020 for a short conference trip and then COVID-19 shut down travel. I couldn't get back \u2013 until now.</p>

<p>Last year, my colleague Derek ran a fantastic set of Replication Games in Australia. When the internal call went out asking who wanted to pick it up this year, I volunteered immediately. This isn't just a work trip; it's a chance to return to a place I love. This year I'm calling it the Australian &amp; New Zealand Replication Tour \u2013 four stops, one purpose: to do better science together.</p>

<h3>Tour Dates and Locations</h3>
<ul>
<li>Sydney \u2014 University of Technology Sydney (UTS): November 13</li>
<li>Brisbane \u2014 The University of Queensland (UQ): November 17</li>
<li>Melbourne \u2014 University of Melbourne: November 26</li>
<li>Wellington \u2014 Victoria University of Wellington (VUW): December 4</li>
</ul>

<h3>What Are the Replication Games?</h3>

<p>The Replication Games function as a hands-on, one-day workshop where teams take a recently published study with open data and code and try to reproduce the main results.</p>

<p>During these workshops, participants:</p>
<ul>
<li><strong>Verify computational reproducibility</strong>: Determine whether rerunning authors' scripts produces matching numbers, figures, and tables</li>
<li><strong>Document the process</strong>: Log version issues, data quirks, and setup steps to facilitate learning rather than assign blame</li>
<li><strong>Probe robustness</strong>: Conduct transparent checks like alternative standard errors or minor specification adjustments when feasible</li>
<li><strong>Share openly</strong>: Emphasize clarity, documentation, and reusability to improve future research practices</li>
</ul>

<p>It's part detective work, part craftsmanship, with the ultimate goal of strengthening confidence in empirical evidence. Successful replications benefit the entire field, while identifying wobbling results reveals where transparency or design improvements are needed.</p>

<h3>Why Replication Games Matter</h3>

<p>These workshops serve multiple purposes within the research community. They function as habit-building exercises for open, reliable research that lower practical barriers to engaging with shared materials. The process rewards thorough documentation and normalizes asking whether findings can be reproduced.</p>

<p>For students and early-career researchers, these games demystify empirical work's technical components. For established scholars, they provide constructive reproducibility assessments. Participants bring curiosity, your laptop, and your patience for Git, while organizers provide datasets, collaborative colleagues, and the gratification of successful reproducibility \u2013 or the clarity gained from confronting obstacles.</p>

<h3>A Personal Return</h3>

<p>For me, this tour represents more than professional responsibility. Having departed Australia hastily in late 2020 during travel restrictions, I frame this return as completing an unfinished chapter. Reliable evidence is a public good\u2014and building it requires shared craft.</p>`,
  },
  {
    slug: "global-development-research-initiative-foundation-gdri-investigation",
    title: "Global Development & Research Initiative Foundation (GDRI) Investigation",
    date: "2025-04-11",
    author: "Abel Brodeur",
    category: "I4R Publication",
    excerpt: "After being alerted about possible misconduct, the I4R started reproducing published papers that use data from a specific NGO (GDRI).",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/figure15-1024x733.png",
    content: `<p>After being alerted about possible misconduct, the I4R started reproducing published papers that use data from a specific NGO (GDRI).</p>

<p>The investigation commenced in November 2024. As of the publication date, the Institute for Replication had completed reproducibility checks on ten studies connected to GDRI.</p>`,
  },
  {
    slug: "open-philanthropy-ai",
    title: "Open Philanthropy \u2013 AI",
    date: "2024-10-16",
    author: "Abel Brodeur",
    category: "Funding",
    excerpt: "We are thrilled to report that we secured additional funding from Open Philanthropy to assess whether LLMs can evaluate scientific papers and test if primary findings reproduce.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/op_ai.png",
    content: `<p>The Institute for Replication will assess whether LLMs can evaluate scientific papers and test if primary findings reproduce successfully. This project tests language models' capability to determine the validity of claims about social and behavioral science phenomena.</p>

<p>The pilot initiative, called Replication Games, divides teams into three groups: human-only, human-machine collaboration, and machine with restricted human oversight. With Open Philanthropy funding, I4R plans to organize seven additional replication games at various universities, recruiting approximately 450 participants total.</p>

<p>The research aims to evaluate human-machine versus machine-only team performance across different settings. Findings will be compiled into a paper targeting publication in premier journals including Nature, Science or PNAS.</p>

<p><strong>Project Duration:</strong> 15 months (April 2024 \u2013 June 2025)</p>

<p>The organization leverages its existing research infrastructure, workflows, and financial support to accelerate progress on evaluating LLM capabilities in this real-world context.</p>`,
  },
  {
    slug: "publishing-and-dissemination",
    title: "Publishing and Dissemination",
    date: "2024-07-23",
    author: "Abel Brodeur",
    category: "Publishing",
    excerpt: "One of I4R's core objectives is to help disseminate reproductions and replications. I4R collaborates with multiple journals and special issues dedicated to replications.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/publishing.png",
    content: `<p>I4R collaborates with multiple journals and special issues dedicated to replications. The Journal of Comments and Replications in Economics (JCRE) publishes comments and replications. Special issues include collaborations with Economic Inquiry, Research &amp; Politics, Canadian Journal of Economics, and World Development Perspectives.</p>

<p>Several journals have replication sections or are open to replication submissions. We conducted a survey of journal editors in late 2021 about their willingness to publish comments and replications. The survey included editors from economics, finance, political science, and international development journals. Results show varying policies across journals, with some actively encouraging replications while others have more restrictive policies.</p>`,
  },
  {
    slug: "replication-games-frequently-asked-questions",
    title: "Replication Games \u2013 Frequently Asked Questions",
    date: "2024-05-17",
    author: "Abel Brodeur",
    category: "Replication Games",
    excerpt: "The games aim to test if selected study's main results are replicable and robust, not to disprove original study. Participants include graduate students, postdocs, and faculty.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/games.jpg",
    content: `<p>The FAQ addresses key aspects of the Replication Games initiative.</p>

<p><strong>Purpose:</strong> The games aim to test if selected study's main results are replicable and robust, not to disprove original study.</p>

<p><strong>Eligibility:</strong> Participants include graduate students, postdocs, faculty at various levels, and researchers from institutions like the World Bank or Federal Reserve. Undergraduates and those with limited programming experience are typically excluded.</p>

<p><strong>Scope of Work:</strong> Teams undertake substantial tasks including data acquisition, variable creation, robustness testing, and error identification.</p>

<p><strong>Collaboration Focus:</strong> The endeavor emphasizes learning and cooperation rather than competition.</p>

<p><strong>Participant Protection:</strong> Researchers can remain anonymous while still being granted co-authorship.</p>

<p><strong>Incentives:</strong> Past competitions offered five $1,000 USD awards across categories, plus meals and social events.</p>

<p><strong>Post-Competition Process:</strong> Participants finalize replications, submit reports, and I4R facilitates author exchanges while maintaining confidentiality when requested.</p>`,
  },
  {
    slug: "replication-games-previous-events-rankings",
    title: "Replication Games \u2013 Previous Events / Rankings",
    date: "2024-05-17",
    author: "Abel Brodeur",
    category: "Replication Games",
    excerpt: "Participation data across multiple Replication Games events. Bank-Funds DC (2023): 108 participants, Ottawa/Vienna (2023): 104 participants, Montreal (2023): 72 participants.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/ranking.jpg",
    content: `<p>The page presents participation data across multiple Replication Games events. Three institutional events are highlighted with their respective statistics:</p>

<ul>
<li><strong>Bank-Funds DC (2023)</strong>: 108 participants and 29 replications completed</li>
<li><strong>Ottawa/Vienna \u2013 WU (2023)</strong>: 104 participants and 27 replications completed</li>
<li><strong>Montreal \u2013 UQAM (2023)</strong>: 72 participants and 17 replications completed</li>
</ul>

<p>Geographic distribution shows participation concentrated in specific regions, with the USA leading participation numbers at 411 individuals, followed by Canada with 219 and the UK with 218 participants. Multiple countries across continents have participated including Australia, Germany, France, Norway, Austria, Sweden, and many others.</p>`,
  },
  {
    slug: "replication-games-a-collaborative-research-initiative",
    title: "Replication Games: A Collaborative Research Initiative",
    date: "2024-05-17",
    author: "Abel Brodeur",
    category: "Replication Games",
    excerpt: "The Replication Games represents a single-day collaborative event designed to bring together researchers focused on reproducing studies from prominent academic journals.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/games.jpg",
    content: `<p>The Replication Games represents a single-day collaborative event designed to bring together researchers focused on reproducing studies from prominent academic journals. The initiative emphasizes replication's critical role in validating scientific findings and ensuring reproducibility across disciplines.</p>

<p>Participants organize into small groups of three to five members sharing comparable research interests. Teams may pursue either robustness replication work or recoding initiatives utilizing raw or intermediate datasets. Preparation involves reviewing the target paper and becoming familiar with its replication package beforehand.</p>

<p>Prior to the event, teams must develop a strategic plan outlining each member's assigned responsibilities during the Games. The event itself typically runs from approximately 8:30 AM to 4:00 PM local time, during which teams execute their replication work collaboratively.</p>

<p>Following the event, teams complete a brief replication report detailing their replication efforts and findings. Participating researchers receive co-authorship recognition on a comprehensive meta-paper that synthesizes findings from multiple replications conducted across all participating teams.</p>`,
  },
  {
    slug: "research-politics-call-for-abstracts",
    title: "Research & Politics Call for Abstracts",
    date: "2024-02-14",
    author: "Abel Brodeur",
    category: "Publishing",
    excerpt: "The journal Research & Politics is soliciting submissions for replications of prominent research, meta-replications, and theoretical contributions on replication practice.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/research_politics.jpg",
    content: `<p>The journal Research &amp; Politics is soliciting submissions in three distinct areas.</p>

<p>First, they welcome papers that reproduce or replicate prominent research, especially frequently cited studies or those used in policy making, with the requirement that submissions advance theory or methods beyond specific application.</p>

<p>Second, the journal accepts meta-replication submissions\u2014multiple replications addressing a single topic. These papers can contextualize the replicability of individual studies or combine studies using same data with different methods.</p>

<p>Third, theoretical contributions examining incentives, norms and ethics that can guide replication practice are encouraged.</p>

<p>Prospective contributors must submit abstracts of less than one page through the Research &amp; Politics ScholarOne submission portal. The submission deadline was September 15, 2022.</p>

<p><strong>Note:</strong> This call for abstracts has since closed.</p>`,
  },
  {
    slug: "research-politics-article",
    title: "Research & Politics Article",
    date: "2024-02-13",
    author: "Abel Brodeur",
    category: "I4R Publication",
    excerpt: "This article examines reproduction and replication practices across political science. Brodeur surveyed data accessibility policies at 28 prominent political science journals.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/r_p_article-1024x548.jpg",
    content: `<p>This article examines reproduction and replication practices across political science. Brodeur surveyed data accessibility policies at 28 prominent political science journals during early June 2023.</p>

<p>Key findings included that four journals employ dedicated data/replication editors: the Journal of Politics, Political Analysis, Political Communication, Political Science Research and Methods, and the Quarterly Journal of Political Science. The American Journal of Political Science maintains a verification process through the Odum Institute. Among the surveyed publications, only Comparative Politics lacked information regarding data or code sharing requirements.</p>

<p>Regarding data sharing mandates, six journals encourage sharing while 21 require it. The author gathered survey responses from editors concerning their openness to publishing comments and replication studies.</p>

<p>The article proposes three recommendations: establishing an award recognizing outstanding replication and extension research; creating a dedicated replication outlet supported by a major disciplinary professional association; and encouraging additional political science journals to employ data editors for improved computational reproducibility.</p>`,
  },
  {
    slug: "alfred-p-sloan-foundation",
    title: "Alfred P. Sloan Foundation",
    date: "2023-12-30",
    author: "Abel Brodeur",
    category: "Funding",
    excerpt: "The institute received $249,600 to advance the frontiers of what we know about the reliability and robustness of scientific findings, and provide technical skills to next-gen researchers.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/sloan.png",
    content: `<p>The institute received support to advance the frontiers of what we know about the reliability and robustness of scientific findings, and provide technical skills and knowledge to the next generation of researchers.</p>

<h3>Three primary objectives guide the work:</h3>

<ol>
<li><strong>Enabling reproducible science</strong> by re-analyzing scientific findings</li>
<li><strong>Organizing and synthesizing</strong> existing evidence</li>
<li><strong>Training the next generation</strong> of researchers and policy-makers</li>
</ol>

<h3>Planned activities include:</h3>
<ul>
<li>Developing and teaching tailored training materials addressing gaps in early-stage research education</li>
<li>Organizing Replication Games with accompanying organizer materials</li>
<li>Creating workshop and skills training opportunities</li>
</ul>

<h3>Expected deliverables through August 2025:</h3>
<ul>
<li>Six Replication Games annually</li>
<li>750 participant slots per year</li>
<li>100 replication reports annually</li>
<li>One comprehensive summary paper</li>
<li>Three workshops per year</li>
<li>60 workshop participants yearly</li>
<li>Training materials for organizers</li>
</ul>

<p>The project runs from September 2023 through August 2025.</p>`,
  },
  {
    slug: "open-philanthropy",
    title: "Open Philanthropy",
    date: "2023-06-22",
    author: "Abel Brodeur",
    category: "Funding",
    excerpt: "The Institute for Replication received $464,698 funding from Open Philanthropy to advance scientific reproducibility research. Which scientific results can we trust?",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/op.png",
    content: `<p>The Institute for Replication received funding from Open Philanthropy to advance scientific reproducibility research. The initiative aims to answer a fundamental question: "Which scientific results can we trust?"</p>

<p>The project pursues three main objectives:</p>

<p><strong>Evidence Generation:</strong> The team plans to systematically reproduce empirical findings from leading journals while replicating hundreds of studies. They target achieving 300-500 economic studies replicated per year by 2026.</p>

<p><strong>Capacity Building:</strong> The organization is developing educational materials on replication methodology and expanding training programs. They intend to scale up Replication Games specifically for researchers and students from underrepresented backgrounds and lower-income countries.</p>

<p><strong>Ecosystem Strengthening:</strong> The initiative seeks to shift scientific norms through policy development. Activities include creating guidelines for editors and authors plus establishing special issues focused on replication studies.</p>

<p>The funded project runs from July 2023 through December 2025, representing a significant expansion of replication efforts in economics and related disciplines.</p>`,
  },
  {
    slug: "economic-inquiry-call-for-papers",
    title: "Economic Inquiry Call for Papers",
    date: "2023-01-09",
    author: "Abel Brodeur",
    category: "Publishing",
    excerpt: "This special issue emphasizes how reproducibility and replicability contribute to a self-correcting system in scientific inquiry. Guest Editors: Brodeur, Drouvelis, Bokhari.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/10/eispecial-1024x724.jpg",
    content: `<p>This special issue emphasizes how reproducibility and replicability contribute to a self-correcting system in scientific inquiry. While prioritizing non-experimental studies, the call also welcomes experimental replications.</p>

<p>The journal invites submissions that:</p>

<ul>
<li>Critically examine prior findings through recoding, testing robustness across alternative methods, or combining these approaches</li>
<li>Conduct meta-replications analyzing multiple studies employing specific methodologies</li>
<li>Advance replication science methodology</li>
</ul>

<p>Research on important, recent work published in leading journals receives priority consideration. Additional areas of interest include papers addressing replication limitations, the value replication brings to scientific understanding, how replication clarifies research validity boundaries, and theoretical examinations of incentives, norms, and ethical considerations in replication practices.</p>

<p><strong>Guest Editors:</strong> Abel Brodeur, Michalis Drouvelis, Farasat Bokhari</p>

<p><strong>Submission Deadline:</strong> January 31, 2024</p>

<p><em>Note: This call for papers has closed.</em></p>`,
  },
  {
    slug: "social-sciences-and-humanities-research-council",
    title: "Social Sciences and Humanities Research Council",
    date: "2022-05-01",
    author: "Abel Brodeur",
    category: "Funding",
    excerpt: "The project aims to push forward boundaries of scientific reproducibility and significantly expand number of replicated studies in economics, finance and related fields. $246,532 CAD.",
    featuredImage: "https://i4replication.org/wp-content/uploads/2025/09/SSHRC.png",
    content: `<p>The project aims to push forward boundaries of scientific reproducibility and significantly expand number of replicated studies in economics, finance and related fields.</p>

<h3>Key Definitions:</h3>
<ul>
<li>Reproducibility refers to duplicating results using identical materials and methods</li>
<li>Replicability encompasses robustness replication (same data, different procedures) and direct replication (recoding with raw/intermediate data)</li>
</ul>

<p>Aggregated results from major replication projects show approximately a 50% replication success rate. Contributing factors include insufficient sample sizes, limited statistical power, and researcher discretion in analytical procedures.</p>

<h3>Reproduction Procedure</h3>
<p>Teams assess reproducibility, standardize file structures and code, verify data sources, execute programs, and finalize reports.</p>

<h3>Replication Procedure</h3>
<p>Replicator teams conduct either robustness or direct replication and prepare comprehensive reports.</p>

<h3>Additional Component</h3>
<p>The initiative organizes Replication Games where researchers collaborate on study replication efforts.</p>

<p><strong>Timeline:</strong> May 2023 through April 2027</p>`,
  },
];
