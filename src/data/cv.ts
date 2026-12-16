// Everything about you lives here. Edit this file to update the site and the printable CV (/cv).
// Projects are separate: one Markdown file each in src/content/projects.
// Photos are separate too: drop images into src/assets/photos.

export const profile = {
  name: 'Michalis Michalopoulos',
  fullName: 'Michail Andreas Michalopoulos',
  role: 'Automotive/Electrical Engineer',
  headline: 'Electrical Engineering student · Automotive Technology · TU/e',
  location: 'Eindhoven, Netherlands',
  tagline:
    "I study Electrical Engineering (Automotive Technology) at TU/e and spend most of my time on power electronics, embedded systems, car software and a bit of security :)",
  // The public address on the site, CV and security.txt. It forwards to Gmail (Cloudflare Email Routing), so if it
  // attracts spam it can be filtered or swapped without touching michail@, which stays for people you write to directly.
  email: 'hello@michalopoulos.dev',
  // Shown in the CV header. Dutch recruiters look for both. Leave empty ('') to hide.
  workAuthorization: 'EU citizen, no work permit needed',
  availability: '', // TODO: e.g. 'Available 16–20 h/week from Feb 2027'
  // PGP key, shown on the Contact page. Put the ASCII-armored public key in public/pgp.asc
  // and its fingerprint here. Leave fingerprint empty ('') to hide the section.
  pgp: {
    fingerprint: '3878 F57E 9224 BC96 E190 77D4 BA6E 0E2E 3105 3DC4',
    file: '/pgp.asc',
  },
  // /.well-known/security.txt (RFC 9116). Expires must be under a year away: bump it every year.
  securityTxt: {
    expires: '2027-12-01T00:00:00.000Z',
    languages: 'en, el',
  },
  // Leave a link empty ('') to hide its icon.
  links: {
    github: 'https://github.com/mikemich',
    linkedin: 'https://www.linkedin.com/in/mikemich',
  },
};

// Short, neutral summary for the printable CV (/cv). Keep this one plain: no smileys.
export const summary =
  'Electrical Engineering student specialising in automotive technology. I work on both hardware and software, from STM32 power-converter firmware to CAN bus tooling in Rust. On the security side I compete in Capture The Flag events and fix bugs in the Linux kernel. I like understanding how a whole system works and checking what I build against real measurements.';

// The About section on the homepage. This is the casual version, in my own words.
export const about = [
  "I'm an Electrical Engineering student at TU/e, specialising in automotive technology. I like working on both the hardware and the software side, so my projects go from STM32 power-converter firmware and Arduino sensors to CAN bus tools in Rust and the odd web app.",
  "Lately I've also been getting into security, mostly through Capture The Flag events with my team (we came 1st in the Beginners bracket at TrojanCTF 2026) and by building small network-monitoring tools. A few of my bug fixes have been merged into the Linux kernel, mostly in ksmbd, its SMB server.",
  "Outside of uni I build little tools for myself, design circuits like amplifiers, power supplies and sensors, keep a few servers running at home and take a lot of photos. I speak English and Greek.",
];

// "Right now" on the About page: what you're doing these days. Keep it concrete, and update it now and then.
export const goals = [
  'Finishing my BSc in Electrical Engineering – Automotive Technology at TU/e.',
  'Fixing bugs in the Linux kernel, mostly in ksmbd, its SMB server.',
  'Playing CTFs with my team and practising on Hack The Box.',
  'Next: my first engineering job, where I want to try both technical and management work.',
];

// The short "Right now" line under the intro on the home page: two or three quick phrases, not sentences.
export const now = ['Finishing my BSc at TU/e', 'Fixing ksmbd bugs in the Linux kernel'];

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  details: string[];
};

export const experience: TimelineItem[] = [
  {
    title: 'Freelance Full-Stack Developer & Graphic Designer',
    org: 'Self-employed',
    period: '2018 – 2022',
    details: [
      'Designed and built websites and web apps for small companies and acquaintances.',
      'Built a Flask dashboard of Greek COVID-19 statistics and a clothing-listings marketplace.',
      'Created graphic design work for clients alongside the web projects.',
    ],
  },
  {
    title: 'Administration & Logistics',
    org: 'Family business',
    period: '2018 – present', // TODO: confirm the end date
    details: ['Supported day-to-day administration and logistics of the family business.'],
  },
];

export const education: TimelineItem[] = [
  {
    title: 'BSc Electrical Engineering – Automotive Technology',
    org: 'Eindhoven University of Technology (TU/e), Eindhoven',
    period: 'Sep 2022 – present',
    details: [
      'Design- and challenge-based projects: small-scale EV efficiency (2022), Venus exploration robots (2023), a thermal therapy device (2023), automated luggage sorting (2024) and STM32 buck-converter control (2025).',
    ],
  },
  {
    title: 'Greek Apolytirion (High School)',
    org: 'Pierce – The American College of Greece, Athens',
    period: '2019 – 2022',
    details: [
      'Focus on Physics, Chemistry and Mathematics.',
      'School robotics club: represented the school at the Panhellenic Robotics Competition, and designed a robotic hand (CAD, electronics and C++ control software).',
    ],
  },
];

export type Award = {
  title: string;
  event: string;
  date: string;
  detail: string;
  // One-line version used by the one-page CV.
  short: string;
  // Also list it under "CTF results" on the Security page.
  ctf?: boolean;
};

export const awards: Award[] = [
  {
    title: '1st place, Beginners bracket',
    event: 'WhiteHats TrojanCTF 2026',
    date: 'May 2026',
    detail:
      '1st of 37 teams in the Beginners bracket (5th of 63 overall) at a day-long team Capture The Flag at TU/e, organised by E.S.H.A. Trojan and WhiteHats B.V. Challenges covered web, cryptography, forensics, reverse engineering, binary exploitation, OSINT and AI.',
    short: '1st of 37 teams (Beginners) and 5th of 63 overall in a day-long team CTF at TU/e.',
    ctf: true,
  },
];

export type Certification = {
  name: string;
  issuer: string;
  date: string;
  link?: string;
};

// Completed certificates only. The section stays hidden while this list is empty.
// Planned: MathWorks Simulink Onramp, MathWorks Stateflow Onramp, Hack The Box CPTS.
export const certifications: Certification[] = [];

// Notable coursework not shown as full projects: the course, then what you did or learned in it.
export const coursework: { course: string; detail: string }[] = [
  {
    course: 'Programming in C',
    detail: 'Seven assignments, including recursive maze pathfinding and a word concordance built on dynamic memory.',
  },
  {
    course: 'Signals & systems with MATLAB',
    detail: 'Fourier series, phasor analysis and spectral synthesis.',
  },
  {
    course: 'Real-time control with Simulink',
    detail: 'Controllers built in MATLAB/Simulink and run on Speedgoat real-time target hardware.',
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: 'Power electronics & control',
    items: ['DC-DC converters', 'PWM & gate drive', 'Control systems', 'Analog & digital circuits'],
  },
  {
    group: 'Simulation & analysis',
    items: ['MATLAB', 'Simulink', 'Speedgoat', 'CFD', 'Signal processing / DSP'],
  },
  {
    group: 'Embedded & automotive',
    items: ['STM32 (HAL, CubeMX)', 'Arduino', 'Raspberry Pi', 'ESP-NOW', 'CAN bus', 'SocketCAN', 'DBC', 'PWM / ADC / interrupts'],
  },
  {
    group: 'Programming',
    items: ['C', 'C++', 'Python', 'Rust', 'Go', 'TypeScript / JavaScript', 'Swift', 'Bash', 'x86 & RISC-V assembly'],
  },
  {
    group: 'Software & web',
    items: ['React', 'React Native (Expo)', 'SwiftUI', 'Electron', 'Flask', 'PyTorch', 'WebAssembly', 'Docker', 'Git & GitHub Actions', 'Nginx / Apache'],
  },
  {
    group: 'Design & tools',
    items: ['Fusion 360', 'AutoCAD', '3D printing', 'LaTeX', 'Microsoft Office'],
  },
  {
    group: 'Systems & infrastructure',
    items: ['Linux (Ubuntu, Arch, Debian, RHEL)', 'Windows Server', 'TrueNAS', 'Unraid', 'Hyper-V', 'Dell iDRAC', 'Networking'],
  },
  {
    group: 'Security',
    items: ['Capture The Flag (CTF)', 'Ethical hacking', 'Passive network analysis (libpcap)', 'TLS / OS fingerprinting', 'Hack The Box & TryHackMe training'],
  },
];

export const languages = [
  { name: 'English', level: 'Fluent' },
  { name: 'Greek', level: 'Fluent' },
];

export const interests = ['Photography', 'Music (bass guitar)', 'Electronics & circuit design', 'Server hardware & homelab'];

// The Security page (/security). Writeups are Markdown files in src/content/writeups.
export const security = {
  intro:
    "I got into security through Capture The Flag events, and I practise on Hack The Box and TryHackMe. I also build defensive tools, like Spectre, which watches network traffic passively, and fix bugs in the Linux kernel. Here you'll find my writeups, CTF results, kernel patches and security projects.",
  // Training platforms. Add your public profile URL to link it; leave '' to show the name only.
  platforms: [
    { name: 'Hack The Box', href: '' },
    { name: 'TryHackMe', href: '' },
  ],
  // Projects carrying any of these tags are listed under "Security projects".
  projectTags: ['Security', 'Reverse engineering'],
};

// Patches merged upstream, listed on the Security page (newest first).
// `stable` marks patches that were also sent to the stable kernel trees.
export type Patch = {
  date: string; // YYYY-MM-DD, when it was committed
  subject: string; // the commit subject, as upstream has it
  detail: string; // one plain sentence on what it fixed
  href: string;
  stable?: boolean;
  cve?: string; // CVE id, if one was assigned
};

export const kernelPatches: Patch[] = [
  {
    date: '2026-12-03',
    subject: 'smb: compress: fix LZ77 match length on big-endian',
    detail: "The SMB client's LZ77 compressor counted matching bytes from the wrong end on big-endian machines, which could corrupt compressed data.",
    href: 'https://git.kernel.org/torvalds/c/9b62aa64ed00',
    stable: true,
  },
  {
    date: '2026-11-13',
    subject: 'ksmbd: sign the last response of a compound that ends early',
    detail: 'When an SMB2 compound ended early, the server signed the wrong response, so clients could not verify either signature.',
    href: 'https://git.kernel.org/torvalds/c/3d322b98b566',
  },
  {
    date: '2026-11-10',
    subject: 'ksmbd: refuse reauthentication of an expired session as another user',
    detail: "An expired SMB session could be reauthenticated over NTLM as a different user, who then took over the original user's open files and shares.",
    href: 'https://git.kernel.org/torvalds/c/265709f9dc27',
    stable: true,
    cve: 'CVE-2026-143080',
  },
  {
    date: '2026-10-23',
    subject: 'ksmbd: select CRYPTO_AES',
    detail: 'SMB3 encryption failed on kernels built without an AES cipher, because ksmbd did not pull one in.',
    href: 'https://git.kernel.org/torvalds/c/2c36c4a86104',
  },
  {
    date: '2026-10-21',
    subject: 'ksmbd: restore Kerberos logins with released ksmbd-tools',
    detail: 'A change to the kernel/userspace message layout broke Kerberos logins with every released ksmbd-tools. Comes with a matching ksmbd-tools patch.',
    href: 'https://git.kernel.org/torvalds/c/0fec4c24e197',
    stable: true,
  },
  {
    date: '2026-10-20',
    subject: 'netfilter: flowtable: extend ct timeout of offloaded GRE flows',
    detail: 'Offloaded GRE flows hit a kernel warning reported by syzbot (a crash with panic_on_warn) and were torn down right away.',
    href: 'https://git.kernel.org/torvalds/c/46ecda278f6e',
    stable: true,
  },
  {
    date: '2026-10-20',
    subject: 'apparmor: check address length before reading AF_UNSPEC bind address',
    detail: 'AppArmor read bytes the caller never supplied when checking a short bind() address.',
    href: 'https://git.kernel.org/torvalds/c/4890a8b1a9df',
  },
  {
    date: '2026-10-20',
    subject: 'ksmbd: reject FILE_ATTRIBUTE_TEMPORARY on directories',
    detail: 'ksmbd accepted an attribute the SMB spec forbids on directories. It now refuses it, like Samba does.',
    href: 'https://git.kernel.org/torvalds/c/8323aab48525',
  },
  {
    date: '2026-10-19',
    subject: 'ksmbd: accept share config responses from ksmbd-tools before 3.5.3',
    detail: 'After a bounds-check change, shares stopped working with older ksmbd-tools releases.',
    href: 'https://git.kernel.org/torvalds/c/4f1ce9ffb996',
    stable: true,
  },
];

// The Tools page (/tools) lists every project with a `tool:` group in its frontmatter,
// in this group order. Groups not listed here come last.
export const toolGroups = [
  'Security & networking',
  'Automotive & embedded',
  'Audio & music',
  'Developer & terminal',
  'Everyday utilities',
];

// Turn sections on or off.
export const features = {
  photography: true,
  security: true,
  // Off until the first tool that runs on the site itself. The tools are listed on /projects meanwhile,
  // and /tools redirects there.
  tools: false,
};
