const whatsappNumber = '03294963776';

export const profile = {
  name: 'Imran Sabir',
  title: 'AI Web Developer & Content Creator',
  concept: 'Beyond Imagination',
  motto: 'Six Worlds. One Creative Mind.',
  tagline: 'Turning Imagination Into Digital Experiences.',
  intro: 'I create immersive websites, engaging digital content and creative visual experiences by combining technology, artificial intelligence and imagination.',
  about: "I'm Imran Sabir, a 20-year-old emerging digital creative from Lahore, Pakistan. I'm currently pursuing my education while exploring AI-assisted web development, content creation and graphic design. I enjoy transforming imaginative ideas into meaningful digital experiences. My goal is to continuously learn, create and collaborate with people who value creativity and innovation.",
  age: 20,
  location: 'Lahore, Pakistan',
  career: 'Emerging Digital Creative',
  portrait: {
    webp: '/assets/images/imran-profile.webp',
    jpeg: '/assets/images/imran-profile.jpg',
    alt: 'Imran Sabir standing beneath a large moon in a landscape with waterfalls',
  },
  education: { completed: 'Intermediate / Grade 12', current: 'BS-level digital studies' },
  skills: [
    'AI-assisted Web Development', 'Content Creation', 'Graphic Design',
    'AI Creative Workflows', 'Responsive Design', 'Creative Visual Storytelling',
  ],
  tools: [
    { name: 'ChatGPT', use: 'Ideation and writing' },
    { name: 'Google Gemini', use: 'AI-assisted exploration' },
    { name: 'Google Flow', use: 'Cinematic video workflows' },
    { name: 'Claude', use: 'Creative and technical thinking' },
  ],
  contact: {
    phone: whatsappNumber,
    whatsapp: `https://wa.me/92${whatsappNumber.slice(1)}`,
    email: 'realimrandeveloper@gmail.com',
    instagram: 'https://www.instagram.com/cybernaticdream?igsh=aTE2ZWtsbDhsNmxx',
    tiktok: 'https://www.tiktok.com/@cybernetic_dream?_r=1&_t=ZS-95MHRW2EZy4',
  },
  seo: {
    siteUrl: 'https://imran-sabir-portfolio-preview.imran-sabir-5197.chatgpt.site/',
    shareDescription: 'Six worlds. One creative mind. Explore the immersive portfolio of Imran Sabir from Lahore, Pakistan.',
    description: 'Explore the creative world of Imran Sabir, an emerging AI web developer and content creator from Lahore, Pakistan, specializing in immersive websites and digital experiences.',
  },
  theme: {
    colors: { ocean: '#78e7e4', moon: '#bab7fa', clouds: '#f2c3a3', developer: '#86ddd9', nostalgia: '#efb973', stars: '#c6a1ff' },
    particles: { mobile: 58, desktop: 150 },
  },
};

export const worlds = [
  { id: 'home', name: 'Underwater World', short: 'Underwater', file: '01-underwater', chapter: 'Introduction', description: 'A dreamlike descent through a luminous ocean of jellyfish and blue light.' },
  { id: 'about', name: 'Moonlight Kingdom', short: 'Moonlight', file: '02-moonlight', chapter: 'About', description: 'An immense moon, shimmering waterfalls and blue butterflies shape a quiet nocturnal kingdom.' },
  { id: 'skills', name: 'Above the Clouds', short: 'The Clouds', file: '03-clouds', chapter: 'Skills', description: 'A floating island opens onto peach clouds, windblown petals and a landscape suspended in the sky.' },
  { id: 'services', name: 'Magical Developer', short: 'Developer', file: '04-developer', chapter: 'Services', description: 'A glass observatory becomes an underwater workplace, surrounded by drifting marine life.' },
  { id: 'work', name: 'Nostalgia Universe', short: 'Nostalgia', file: '05-nostalgia', chapter: 'Work', description: 'Paper planes, an old television and a garden at golden hour evoke the warmth of childhood memories.' },
  { id: 'contact', name: 'Creating Between the Stars', short: 'The Stars', file: '06-creator', chapter: 'Contact', description: 'A desk and laptop sit among orbiting planets in a studio imagined at the edge of space.' },
] as const;

export type World = (typeof worlds)[number];
export type WorldId = World['id'];
export const heroPosters = {
  mobile: '/assets/posters/01-underwater-mobile.webp',
  desktop: '/assets/posters/01-underwater.webp',
};

export const media = (file: string) => ({
  poster: `/assets/posters/${file}.jpg`,
  desktop: `/assets/videos/${file}.mp4`,
  mobile: `/assets/mobile/${file}.mp4`,
});

export const services = [
  { title: 'Personal portfolio websites', description: 'A tailored home for your work, point of view and the people you want to reach.', preview: 'Work with a point of view.' },
  { title: 'Business websites', description: 'A clear, approachable website that explains your business and makes it easy for customers to get in touch.', preview: 'A better first impression.' },
  { title: 'Landing pages', description: 'A focused page for a launch, offer or creative idea, built around one clear next step.', preview: 'Give your next idea a home.' },
  { title: 'Responsive website design', description: 'Layouts, typography and navigation designed to feel natural on phones, tablets and desktop screens.', preview: 'Designed for every screen.' },
  { title: 'Creative interactive websites', description: 'Considered motion and interaction that make the experience memorable and keep it easy to use.', preview: 'Make the web feel alive.' },
  { title: 'AI-assisted web development', description: 'Use AI to explore concepts and speed up iteration, with hands-on review of the design and implementation.', preview: 'From idea to interactive.' },
] as const;

export const creativeServices = [
  'AI Video Creation', 'Content Creation', 'Creative Storytelling',
  'Social Media Creative Content', 'Graphic Design',
] as const;

export const projectCategories = ['Web Development', 'AI Cinematic Videos', 'Content Creation', 'Graphic Design'] as const;
export type Category = (typeof projectCategories)[number];

export type Project = {
  id: string;
  title: string;
  category: Category;
  description: string;
  video?: string;
  captions?: string;
  image?: string;
  url?: string;
  format?: string;
};

export const projects: Project[] = worlds.map((world) => ({
  id: world.file,
  title: world.name,
  category: 'AI Cinematic Videos',
  description: world.description,
  video: world.file,
  captions: '/assets/captions/cinematic-soundtrack.vtt',
  format: 'Personal project · AI-assisted cinematic video',
}));

export function whatsapp(message: string) {
  return `${profile.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}
