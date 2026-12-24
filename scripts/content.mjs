// Everything the profile says. Edit this file, then run `npm run build`.

const repo = (name) => `https://github.com/mehedi-107/${name}`;
const linkedin = 'https://www.linkedin.com/in/md-mehedi-hasan-369581281';
const codeforces = 'https://codeforces.com/profile/mEHEDI-hASAN';
const repositories = 'https://github.com/mehedi-107?tab=repositories';

// Codeforces is off for now. `true` brings back its rating card and its link.
const showCodeforces = false;

// Where GitHub serves the pictures from.
export const assets = 'https://github.com/mehedi-107/mehedi-107/raw/main/assets';

export const intro = {
  url: repositories,
  hello: "Hi, I'm Mehedi.",
  name: 'Md. Mehedi Hasan',
  line: 'CSE undergraduate at BUET, working on systems, networks and applied AI.',
};

export const now = {
  url: 'https://github.com/msbsurfi/avro-linux',
  rows: [
    { icon: 'flask-conical', head: 'Thesis', text: ', in progress: drift-aware intrusion detection for 5G and beyond mobile networks' },
    { icon: 'git-pull-request', head: 'Open source', text: ': shipped Avro Linux (Remastered) v1.3.1, Oct 2026' },
  ],
};

export const awards = {
  url: linkedin,
  first: { place: 'Champion', event: 'AI Engineering Hackathon 2025', by: 'Poridhi.io × Brain Station 23 · Apr 2025' },
  others: [
    { place: '2nd place', event: 'Multi-task track, ABAW-11', year: '2026' },
    { place: '7th place', event: 'LoViF image compression', year: '2026' },
    { place: '2nd runner-up', event: 'Microservices & DevOps', year: '2024' },
  ],
};

export const research = {
  url: 'https://arxiv.org/abs/2607.16546',
  papers: [
    {
      title: 'AffectFuse: Cross-Task Feature Fusion with Temporal Modeling for Multi-Task Affective Behavior Analysis',
      where: 'arXiv:2607.16546 · 2026',
      award: '2nd place, ABAW-11',
    },
    {
      title: 'LoViF 2026 Challenge on Ultra-Low Bitrate Image Compression',
      where: '2nd LoViF Workshop @ ECCV 2026 · team ranked 7th',
    },
  ],
};

// Four small cards, shown in this order.
export const projects = [
  { id: 'agrisense', kind: 'Hackathon', title: 'IrisOut AgriSense', text: 'Crop-planning agent with live weather and retrieval.', url: repo('IrisOut_AgriSense') },
  { id: 'hystart', kind: 'Networks', title: 'HyStart++ in ns-3', text: 'RFC 9406 slow-start exit for TCP CUBIC and NewReno.', url: repo('ns-3-computer-network-project') },
  { id: 'compiler', kind: 'Systems', title: 'C-Subset Compiler', text: 'Flex and ANTLR4 to x86-16, with a peephole pass.', url: repo('cse-310-compiler-sessional') },
  { id: 'xv6', kind: 'Systems', title: 'xv6 Extensions', text: 'Syscall history, tickets and an MLFQ scheduler.', url: repo('cse-314-operating-system') },
];

export const openSource = {
  url: 'https://github.com/eclipse-theia/theia/pulls?q=is%3Apr+author%3Amehedi-107+is%3Amerged',
  theia: {
    name: 'Eclipse Theia',
    text: '3 merged pull requests',
    latest: [
      { number: '#18358', title: 'Default build task in launch configs' },
      { number: '#17917', title: 'Keep task input prompts open' },
    ],
  },
  avro: { name: 'Avro Linux', text: 'Bangla typing for Debian and Ubuntu' },
};

// The rating history is in data/codeforces.json.
export const rating = showCodeforces && { url: codeforces, rank: 'Specialist' };

export const code = {
  url: repositories,
  title: 'All my code',
  text: 'Compilers, kernels, networks, ML and web',
};

export const profiles = [
  { id: 'linkedin', name: 'LinkedIn', shown: 'md-mehedi-hasan', url: linkedin },
  { id: 'scholar', name: 'Google Scholar', short: 'Scholar', shown: 'Publications', url: 'https://scholar.google.com/citations?user=wuuYLMEAAAAJ' },
  showCodeforces && { id: 'codeforces', name: 'Codeforces', shown: 'mEHEDI-hASAN', url: codeforces },
].filter(Boolean);
