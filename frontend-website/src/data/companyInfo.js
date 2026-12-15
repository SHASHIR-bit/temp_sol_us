export const CLIENT_LOGOS = [
    { file: 'adp.png', name: 'ADP' },
    { file: 'ibm.png', name: 'IBM' },
    { file: 'oracle.png', name: 'Oracle' },
    { file: 'Capital_One_logo.png', name: 'Capital One' },
    { file: 'cognizant.png', name: 'Cognizant' },
    { file: 'infosys.png', name: 'Infosys' },
    { file: 'dhl.png', name: 'DHL' },
    { file: 'ericsson.png', name: 'Ericsson' },
    { file: 'xerox.png', name: 'Xerox' },
    { file: 'mphasis.png', name: 'Mphasis' },
    { file: 'virtusa.png', name: 'Virtusa' },
    { file: 'biocon.png', name: 'Biocon' },
    { file: 'cai.jpeg', name: 'CAI' },
    { file: 'ascendion-logo.jpg', name: 'Ascendion' }
];

export const HERO_PILLARS = [
    {
        id: 'consulting',
        label: 'Consulting & Strategy',
        kicker: 'IT Advisory · Fortune 250+ Delivery',
        headline: 'Aligning enterprise strategy, talent, and engineering execution.',
        image: 'img/whowe.jpg',
        imagePos: 'center 20%',
        captionTitle: 'People-First Enterprise Advisory',
        captionSub: 'Strategic consulting & specialized delivery without legacy firm overhead.'
    },
    {
        id: 'technology',
        label: 'Data, AI & Cloud',
        kicker: 'Snowflake · AWS · Hybrid Multicloud',
        headline: 'Transforming enterprise data estates into predictive AI platforms.',
        image: 'img/carousel-1.jpg',
        imagePos: 'center center',
        captionTitle: 'Snowflake & AWS Data Architecture',
        captionSub: 'S3, SQS, Snowpipes & Snowpark ML engineered for governed scale.'
    },
    {
        id: 'development',
        label: 'Software & Staffing',
        kicker: 'Full-Stack · QA · U.S. E-Verified',
        headline: 'Building resilient digital products with dedicated engineering teams.',
        image: 'img/careers1.jpg',
        imagePos: 'center 18%',
        captionTitle: 'Full-Stack & E-Verified Workforce',
        captionSub: 'Cross-border teams across Sterling VA, Hyderabad & Khammam.'
    }
];

export const SERVICES = [
    {
        code: '01',
        slug: 'data-ai',
        to: '/products',
        icon: 'fab fa-asymmetrik',
        image: 'img/ml-use-case.jpg',
        imageFit: 'contain',
        title: 'Data & AI Engineering',
        tag: 'Snowflake · AWS · ML',
        summary: 'Transform hybrid multicloud data estates into governed analytics and predictive AI platforms.',
        details: 'Our AI and data domain teams accelerate hybrid multicloud transformation—combining AWS S3, SQS event triggers, Snowflake Snowpipes, governance quality checks, and Snowpark ML modeling.',
        highlights: ['Amazon S3 & SQS event ingestion', 'Snowpipes & automated quality governance', 'Snowpark (PySpark) predictive AI workflows']
    },
    {
        code: '02',
        slug: 'application-development',
        icon: 'fas fa-laptop-code',
        image: 'img/about-2.jpg',
        imagePos: 'center 16%',
        title: 'Application Development',
        tag: 'React · Dynamic UI · Portals',
        summary: 'Enterprise web portals and interactive digital interfaces engineered for clarity and speed.',
        details: 'We design and build dynamic, responsive web applications with intuitive user interfaces delivered by experienced full-stack frontend and API engineers.',
        highlights: ['Interactive enterprise web applications', 'Modern responsive UI/UX engineering', 'End-to-end REST & portal integration']
    },
    {
        code: '03',
        slug: 'software-development',
        icon: 'fab fa-artstation',
        image: 'img/carousel-2.jpg',
        imagePos: 'center center',
        title: 'Software Engineering',
        tag: 'Microservices · Node · Java',
        summary: 'Mission-critical full-stack systems and microservices architected for reliability and security.',
        details: 'We architect scalable, enterprise-grade full-stack applications, systems integrations, and API platforms tailored to complex business workflows and security standards.',
        highlights: ['Full-stack enterprise system delivery', 'Systems integration & maintenance', 'Security-focused API architectures']
    },
    {
        code: '04',
        slug: 'cloud-development',
        icon: 'fa fa-cloud',
        image: 'img/carousel-1.jpg',
        imagePos: 'center center',
        title: 'Cloud Architecture',
        tag: 'AWS · Azure · Cloud Storage',
        summary: 'Cloud-native infrastructure, storage engineering, and resilient multicloud deployments.',
        details: 'Our cloud specialists help enterprises adopt scalable cloud storage, containerized workloads, and modern AWS/Azure deployment architectures with high availability.',
        highlights: ['AWS & Azure cloud platform engineering', 'Resilient enterprise cloud data storage', 'Modern CI/CD & infrastructure automation']
    },
    {
        code: '05',
        slug: 'infrastructure-management',
        icon: 'fa fa-industry',
        image: 'img/whatwe2.jpg',
        imagePos: 'center 20%',
        title: 'Infrastructure Management',
        tag: 'Reliability · Governance · 24/7 Support',
        summary: 'Continuous operational excellence centered on partnership and transformation execution.',
        details: 'We deliver infrastructure management services grounded in global delivery principles: growth through partnership, service delivery excellence, and transformation-focused execution.',
        highlights: ['24/7 delivery & operational support', 'Enterprise project management & governance', 'Performance & uptime optimization']
    },
    {
        code: '06',
        slug: 'software-qa',
        icon: 'fas fa-chart-pie',
        image: 'img/about-1.jpg',
        imagePos: 'center 14%',
        title: 'Software Quality Testing',
        tag: 'QA Automation · Reliability',
        summary: 'Meticulous quality assurance protecting production reliability and release confidence.',
        details: 'Solvency Inc provides thorough software Quality Assurance (QA) engineering—validating functional accuracy, stability, and performance across every release cycle.',
        highlights: ['Comprehensive QA & regression validation', 'Performance & reliability verification', 'Consistent release quality standards']
    },
    {
        code: '07',
        slug: 'bpo',
        icon: 'fas fa-business-time',
        image: 'img/whowe.jpg',
        imagePos: 'center 20%',
        title: 'Business Process Outsourcing',
        tag: 'Voice · Non-Voice Operations',
        summary: 'Structured customer-care and enterprise process operations tailored to global scale.',
        details: 'As a Business Process Outsourcing partner, Solvency Inc supports complex voice and non-voice customer operations aligned seamlessly to client quality metrics.',
        highlights: ['Complex voice & non-voice workflows', 'Dedicated client-aligned support pods', 'Scalable global operational delivery']
    }
];

export const INDUSTRIES = [
    { img: 'img/project-7.jpg', label: 'IoT & OEM', sub: 'Connected OEM telemetry & data engineering' },
    { img: 'img/banking.jpg', label: 'Banking & Financial', sub: 'High-trust core platforms & data pipelines' },
    { img: 'img/project-4.jpg', label: 'Education', sub: 'Scalable digital learning & campus systems' },
    { img: 'img/project-5.jpg', label: 'Insurance', sub: 'Workflow modernization, QA & risk analytics' },
    { img: 'img/scm.jpg', label: 'Supply Chain Management', sub: 'Logistics intelligence & operational visibility' },
    { img: 'img/retail.jpg', label: 'Retail & Commerce', sub: 'Omnichannel engineering & forecasting platforms' }
];

export const ADDITIONAL_VERTICALS = [
    'Information Technology',
    'Energy',
    'Chemicals',
    'Pharmaceuticals',
    'Rail & Infrastructure',
    'Manufacturing',
    'Telecommunications'
];

export const BRANCHES = [
    {
        img: 'img/branches/1.jpg',
        region: 'United States · HQ',
        city: 'Sterling, Virginia',
        email: 'info@solvency.us',
        address: '44330 Mercure Cir, Ste 144, Sterling, VA 20166, USA',
        phoneHref: 'tel:+12029824237',
        phone: '+1 2029824237',
        fax: null
    },
    {
        img: 'img/branches/2.jpeg',
        region: 'India · Delivery Hub',
        city: 'Hyderabad, Telangana',
        email: 'info@solvency.in',
        address: 'Street No. 1, Kakathiya Nagar, Habsiguda, Hyderabad 500007, India',
        phoneHref: 'tel:+917995974333',
        phone: '+91 79959 74333',
        fax: 'Fax 866 594 4637'
    },
    {
        img: 'img/branches/31.jpg',
        region: 'India · Engineering Center',
        city: 'Khammam, Telangana',
        email: 'info@solvency.in',
        address: 'IT HUB, 5th Floor, Block-B, Indira Nagar, Khammam, Telangana 507002, India',
        phoneHref: 'tel:+917995974333',
        phone: '+91 79959 74333',
        fax: 'Fax 866 594 4637'
    }
];

export const VALUES = [
    ['Trust', 'We earn and value client and colleague trust through accountable action and transparent delivery.'],
    ['Customer Satisfaction', 'We hold every software and staffing engagement to exacting quality benchmarks.'],
    ['Teamwork', 'Open, candid collaboration aligns our engineers seamlessly with client objectives.'],
    ['Integrity', 'Every business practice is anchored in honesty, ethics, and mutual respect.'],
    ['Leadership', 'Proactive leadership drives continuous improvement and measurable client impact.'],
    ['Commitment & Accountability', 'We measure ourselves strictly by business outcomes—not mere activity.'],
    ['People & Growth', 'Our engineers and consultants are the core strength driving long-term client success.'],
    ['Innovation', 'We champion creative engineering across cloud, data, and AI architectures.']
];

export const SNOWFLAKE_PIPELINE = [
    {
        step: '01',
        title: 'Collection & Amazon S3 Staging',
        desc: 'OEM and enterprise datasets are collected cleanly and landed into designated Amazon S3 storage buckets.',
        detail: 'Partitioned raw ingestion zones isolate incoming source feeds before validation.'
    },
    {
        step: '02',
        title: 'Amazon SQS & Snowstage Triggering',
        desc: 'Amazon SQS notifies Snowflake immediately upon batch arrival, staging incoming files via Snowstage.',
        detail: 'Event-driven messaging eliminates polling delays and keeps downstream tables fresh.'
    },
    {
        step: '03',
        title: 'Snowpipes & Data Quality Checks',
        desc: 'Solvency-designed Snowpipes automate ingestion while enforcing domain data quality and security governance.',
        detail: 'Cleansed enterprise schemas prevent bad records from reaching analytics consumers.'
    },
    {
        step: '04',
        title: 'Snowpark ML & Predictive Insights',
        desc: 'Snowpark (PySpark) prepares governed tables for machine learning models and production business forecasts.',
        detail: 'Empowers analysts and data scientists to run predictive workloads directly inside Snowflake.'
    }
];

export const CAREER_SPECIALTIES = [
    'Software Engineer',
    'Business Analyst',
    'Full Stack Development (Node.js / Java)',
    'Data Engineer',
    'Data Analyst',
    'Big Data Engineering',
    'Front-end Engineer',
    'AWS / Azure Cloud Computing'
];
