export type SectionId = 'hero' | 'about' | 'skills' | 'work' | 'education' | 'contact';

export type LexRole = 'No token' | 'Customer' | 'Lawyer' | 'Admin';

export interface LexEndpoint {
  id: string;
  title: string;
  method: 'GET' | 'POST' | 'PUT';
  path: string;
  allowedRoles: LexRole[];
}

export interface SkillBlock {
  id: 'frontend' | 'backend' | 'database' | 'tools';
  title: string;
  subtitle: string;
  chips: { label: string; badge: string }[];
  extra: string;
  projectLinks: { label: string; projectId: string }[];
  layerIndex: 0 | 1 | 2 | 3;
}

export interface WorkProject {
  id: string;
  name: string;
  type: string;
  description: string;
  tech: string;
  bgColor: string;
  pageTint: string;
  isLightCard: boolean;
  primaryButtonLabel: string;
  secondaryButtonLabel: string;
  secondaryHref: string;
  image?: string;
  imageAlt?: string;
  interactive?: 'lex-rbac';
  caseStudy: {
    overview: string;
    architecture: string[];
    highlights: string[];
  };
}

export interface SmallBuild {
  id: string;
  name: string;
  summary: string;
  tech: string;
  image?: string;
  imageAlt: string;
  liveHref: string;
  details: string;
}

export interface EducationItem {
  id: string;
  kind: 'Degree' | 'Diploma';
  title: string;
  institution: string;
  bullets?: string[];
  period: string;
  segments: {
    total: number;
    primaryCount: number;
    primaryLabel: string;
    secondaryLabel?: string;
  };
}

export const PROFILE = {
  firstName: 'Mohamed',
  lastName: 'ELNENY',
  fullName: 'Mohamed ELNENY',
  initials: 'ME',
  role: 'Full stack developer',
  city: 'Cairo',
  country: 'Egypt',
  locationFull: 'Cairo, Egypt',
  heroLines: [
    'I build web apps end to end:',
    'React in front, ASP.NET',
    'Core behind.',
  ],
  aboutStatement:
    "I'm a full stack developer from Cairo. I build the React interface people use, and the ASP.NET Core API and SQL Server database behind it.",
  aboutMeta: {
    studied: 'Computer Science, Cairo University',
    languages: 'Arabic (native), English (intermediate professional)',
    lookingFor: 'A junior developer role',
  },
  availability:
    "I'm in Cairo, open to projects and looking for a junior role in .NET, React or both.",
  email: 'mohamed.elneny.dev@gmail.com',
  whatsappNumber: '201024889120',
  socials: [
    {
      name: 'LinkedIn',
      handle: 'Mohamed ELNENY',
      href: 'https://linkedin.com/in/mohamed-elneny-dev',
      icon: 'linkedin' as const,
    },
    {
      name: 'GitHub',
      handle: 'mohamedelneny-dev',
      href: 'https://github.com/mohamedelneny-dev',
      icon: 'github' as const,
    },
    {
      name: 'Telegram',
      handle: 'Mohamed ELNENY',
      href: 'https://t.me/mohamedelneny_dev',
      icon: 'telegram' as const,
    },
    {
      name: 'Instagram',
      handle: '@mohamedelneny.dev',
      href: 'https://instagram.com/mohamedelneny.dev',
      icon: 'instagram' as const,
    },
  ],
  portraitSrc: '/src/assets/images/mohamed_8k_green_key_1798242815497.jpg',
  androidSrc: '/src/assets/images/mohamed_8k_android_exact_match_1798244248412.jpg',
};

export const NAV_LINKS: { id: Exclude<SectionId, 'hero' | 'contact'>; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'education', label: 'Education' },
];

export const SKILL_BLOCKS: SkillBlock[] = [
  {
    id: 'frontend',
    title: 'Front end',
    subtitle: 'What people see and touch.',
    chips: [
      { label: 'React', badge: 'Re' },
      { label: 'Next.js', badge: 'Nx' },
      { label: 'TypeScript', badge: 'TS' },
      { label: 'JavaScript', badge: 'JS' },
      { label: 'Redux Toolkit', badge: 'Rx' },
      { label: 'Three.js', badge: '3D' },
      { label: 'GSAP', badge: 'GS' },
      { label: 'Tailwind CSS', badge: 'TW' },
      { label: 'SCSS', badge: 'SC' },
      { label: 'Material UI', badge: 'MU' },
      { label: 'Bootstrap', badge: 'BS' },
    ],
    extra: 'HTML, CSS, React Three Fiber, Formik, Yup, responsive design',
    projectLinks: [
      { label: 'Hoodis3D', projectId: 'hoodis3d' },
      { label: 'MakBook', projectId: 'makbook' },
      { label: 'E-Commerce Platform', projectId: 'ecommerce' },
    ],
    layerIndex: 0,
  },
  {
    id: 'backend',
    title: 'Back end',
    subtitle: 'The rules behind the page, and who is allowed in.',
    chips: [
      { label: 'C#', badge: 'C#' },
      { label: 'ASP.NET Core', badge: '.N' },
      { label: 'JWT', badge: 'JW' },
    ],
    extra:
      'ASP.NET MVC, RESTful APIs, role-based authorization, Clean Architecture, dependency injection, OOP, SOLID',
    projectLinks: [{ label: 'LEX', projectId: 'lex' }],
    layerIndex: 1,
  },
  {
    id: 'database',
    title: 'Database',
    subtitle: 'Where everything is kept.',
    chips: [{ label: 'SQL Server', badge: 'DB' }],
    extra: 'Entity Framework Core, LINQ',
    projectLinks: [{ label: 'LEX', projectId: 'lex' }],
    layerIndex: 2,
  },
  {
    id: 'tools',
    title: 'Tools',
    subtitle: 'How the layers go together and get online.',
    chips: [
      { label: 'Git', badge: 'Gt' },
      { label: 'GitHub', badge: 'GH' },
      { label: 'Postman', badge: 'PM' },
      { label: 'Swagger', badge: 'SW' },
      { label: 'Axios', badge: 'Ax' },
      { label: 'Vercel', badge: 'Vc' },
      { label: 'Docker', badge: 'Dk' },
    ],
    extra: 'Docker and CI/CD at a basic level',
    projectLinks: [],
    layerIndex: 3,
  },
];

export const LEX_ROLES: LexRole[] = ['No token', 'Customer', 'Lawyer', 'Admin'];

export const LEX_ENDPOINTS: LexEndpoint[] = [
  {
    id: 'browse-lawyers',
    title: 'Browse the lawyers',
    method: 'GET',
    path: '/api/lawyer',
    allowedRoles: ['No token', 'Customer', 'Lawyer', 'Admin'],
  },
  {
    id: 'send-case',
    title: 'Send a case to a lawyer',
    method: 'POST',
    path: '/api/cases/assign-case-Customer',
    allowedRoles: ['Customer'],
  },
  {
    id: 'lawyer-inbox',
    title: "Open the lawyer's inbox",
    method: 'GET',
    path: '/api/cases/incoming-requests-Lawyer',
    allowedRoles: ['Lawyer'],
  },
  {
    id: 'accept-reject',
    title: 'Accept or reject a case',
    method: 'PUT',
    path: '/api/cases/UpdateStatusCase-Lawyer',
    allowedRoles: ['Lawyer'],
  },
  {
    id: 'review-lawyer',
    title: 'Review a lawyer',
    method: 'POST',
    path: '/api/review/add',
    allowedRoles: ['Customer'],
  },
  {
    id: 'approve-lawyer',
    title: 'Approve a new lawyer',
    method: 'PUT',
    path: '/api/admin/accept/{id}',
    allowedRoles: ['Admin'],
  },
];

export const WORK_PROJECTS: WorkProject[] = [
  {
    id: 'lex',
    name: 'LEX',
    type: 'Legal services API',
    description:
      "A back end that connects people with lawyers. Customers send cases, lawyers accept or reject them, and an admin checks every lawyer's papers first.",
    tech: '.NET 8, ASP.NET Core Web API, Entity Framework Core, SQL Server, JWT',
    bgColor: '#221650',
    pageTint: '#DCD6F2',
    isLightCard: false,
    primaryButtonLabel: 'Read about it',
    secondaryButtonLabel: 'See the code',
    secondaryHref: 'https://github.com/mohamedali-dev/lex-legal-api',
    interactive: 'lex-rbac',
    caseStudy: {
      overview:
        'LEX is a production-structured REST API built with .NET 8 and Clean Architecture to coordinate clients, verified lawyers, and administrative reviewers across a complete legal case lifecycle.',
      architecture: [
        'Layered Clean Architecture separating Domain entities, Application DTOs/services, Infrastructure EF Core repositories, and API controllers.',
        'Role-based JWT authentication with granular policy checks for Customer, Lawyer, and Admin roles.',
        'SQL Server relational schema with indexed case statuses, lawyer verification credentials, and customer review constraints.',
      ],
      highlights: [
        'Zero-trust endpoint authorization: unauthenticated callers can only browse public verified lawyer directories.',
        'Documented completely via Swagger/OpenAPI with structured global exception handling middleware.',
        'Built-in case state machine preventing invalid transitions between Pending, Accepted, and Closed states.',
      ],
    },
  },
  {
    id: 'hoodis3d',
    name: 'Hoodis3D',
    type: '3D product page',
    description:
      'A hoodie store page you can play with. Turn the 3D hoodie, change its colour, and move the mouse to make the character look around.',
    tech: 'React 19, Three.js, React Three Fiber, GSAP, Lenis, Tailwind CSS',
    bgColor: '#8FD3E4',
    pageTint: '#DCEFF5',
    isLightCard: true,
    primaryButtonLabel: 'Read about it',
    secondaryButtonLabel: 'Open the site',
    secondaryHref: 'https://hoodis3d-mohamedali.vercel.app',
    image: '/src/assets/images/project_hoodis3d_1798226164311.jpg',
    imageAlt: 'Hoodis3D interactive 3D apparel product page preview',
    caseStudy: {
      overview:
        'An interactive apparel storefront where shoppers inspect a stylized 3D character wearing customizable hoodies, switching fabric palettes and viewing smooth GSAP camera choreographies.',
      architecture: [
        'React Three Fiber scene with custom lighting rig, HDR environment reflections, and pointer-tracked character head rotation.',
        'Instant material swatch swapping synchronized with React state and smooth GSAP color tweening.',
        'Lenis smooth scroll paired with ScrollTrigger camera waypoints for fluid desktop and mobile navigation.',
      ],
      highlights: [
        'Compressed GLTF assets keeping initial interactive load lightweight and responsive.',
        'Maintains smooth 60fps transitions with reduced-motion fallback controls.',
      ],
    },
  },
  {
    id: 'makbook',
    name: 'MakBook',
    type: '3D landing page',
    description:
      "An interactive MacBook Pro page inspired by Apple's product sites. Scrolling drives the laptop, the images and the text.",
    tech: 'React, Three.js, React Three Fiber, GSAP, Tailwind CSS',
    bgColor: '#07070A',
    pageTint: '#D8D6E4',
    isLightCard: false,
    primaryButtonLabel: 'Read about it',
    secondaryButtonLabel: 'Open the site',
    secondaryHref: 'https://makbook-mohamedali.vercel.app',
    image: '/src/assets/images/project_makbook_1798226166808.jpg',
    imageAlt: 'MakBook Pro dark 3D product landing page preview',
    caseStudy: {
      overview:
        'A scroll-choreographed hardware launch page inspired by flagship laptop showcases, where scroll progress smoothly opens the lid, rotates the chassis, and reveals display engineering callouts.',
      architecture: [
        'Synchronized GSAP ScrollTrigger timelines driving 3D lid hinge angles and dramatic studio rim lights.',
        'Crisp dark-mode editorial typography paired with high-contrast specular hardware photography.',
      ],
      highlights: [
        'Pinned scroll sequences with zero layout shift across desktop and tablet breakpoints.',
        'Modular hardware section components enabling rapid content iteration.',
      ],
    },
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Platform',
    type: 'Online shop',
    description:
      'A full shop front. Browse by category or brand, fill a cart, keep a wishlist, check out and look back at past orders.',
    tech: 'React, Axios, Formik, Yup, Tailwind CSS',
    bgColor: '#10492B',
    pageTint: '#D7E8DF',
    isLightCard: false,
    primaryButtonLabel: 'Read about it',
    secondaryButtonLabel: 'Open the site',
    secondaryHref: 'https://freshcart-mohamedali.vercel.app',
    image: '/src/assets/images/project_ecommerce_1798226165670.jpg',
    imageAlt: 'E-Commerce Platform online retail storefront preview',
    caseStudy: {
      overview:
        'A complete multi-category retail storefront supporting brand/category filtering, persistent shopping cart, wishlist management, validated checkout forms, and historical order tracking.',
      architecture: [
        'Axios API client with JWT auth interceptors for seamless protected routes and session persistence.',
        'Formik + Yup schema validation across registration, login, password reset, and shipping address flows.',
        'Optimistic cart quantity updates with real-time price totals and responsive product grids.',
      ],
      highlights: [
        'Clean modular state management for cart, wishlist, and checkout steps.',
        'Accessible keyboard navigation and crisp product hierarchy across all screen sizes.',
      ],
    },
  },
];

export const MORE_BUILDS: SmallBuild[] = [
  {
    id: 'mealify',
    name: 'Mealify',
    summary: 'A restaurant page with a menu, chefs and a gallery.',
    tech: 'HTML5, CSS3, Responsive Grid, Dark Mode',
    image: '/src/assets/images/project_mealify_1798226166732.jpg',
    imageAlt: 'Mealify restaurant landing page preview',
    liveHref: 'https://mealify-mohamedali.vercel.app',
    details:
      'A refined culinary landing page showcasing chef profiles, interactive gallery masonry, reservation contact block, and instant theme switching built with semantic HTML and custom CSS layout architecture.',
  },
  {
    id: 'daniels',
    name: 'Daniels',
    summary: 'A one-page portfolio for a designer.',
    tech: 'HTML5, Bootstrap 5, JavaScript, CSS Animations',
    imageAlt: 'Daniels minimalist designer portfolio preview',
    liveHref: 'https://daniels-mohamedali.vercel.app',
    details:
      'A sleek monochrome one-page showcase for a multidisciplinary designer featuring filterable portfolio grids, client testimonial carousel, animated skill bars, and responsive navigation.',
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'degree',
    kind: 'Degree',
    title: 'Computer Science',
    institution: 'Faculty of Computers and Artificial Intelligence, Cairo University',
    period: '2022 to 2026',
    segments: {
      total: 4,
      primaryCount: 4,
      primaryLabel: 'Four years',
    },
  },
  {
    id: 'diploma',
    kind: 'Diploma',
    title: 'Full Stack Web Development',
    institution: 'Route IT Training Center',
    bullets: [
      'Built an e-commerce API with ASP.NET Core Web API and SQL Server.',
      'Built more than four front-end projects with HTML, CSS, JavaScript and React.',
    ],
    period: 'February to December 2025',
    segments: {
      total: 10,
      primaryCount: 5,
      primaryLabel: 'Five months of front end',
      secondaryLabel: 'Five months of back end',
    },
  },
];

export const CONTACT_PROJECT_TYPES = [
  'a website',
  'a full-stack web app',
  'an ASP.NET Core API',
  'a 3D landing page',
  'a frontend role chat',
] as const;

export const CONTACT_TIMELINES = [
  'within a month',
  'within 2 weeks',
  'within 2-3 months',
  'on a flexible timeline',
] as const;
