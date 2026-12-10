import EventManagement from "../assets/event-management.png"
import ChatApp from '../assets/chat-app.png'
import DiscordBot from "../assets/discord-bot.png"
import TaskFlow from '../assets/task-flow.png'
import Adhithi from '../assets/Adhithi-eventmanagement.png'
import QRCardStudio from '../assets/qr-card-studio.png'
import WorkPilot from '../assets/WorkPilot.png'
import { FaHtml5, FaCss3Alt, FaReact, FaBootstrap } from "react-icons/fa";
import { SiDjango, SiJavascript, SiJquery, SiPython, SiTailwindcss } from "react-icons/si";

export const projects = [
    {
        id: 1,
        name: "Event Management System",
        project_type: "Full Stack Project",
        description: "The Event Management Web Application is a modern, full-stack, multi-tenant digital platform built to streamline the entire lifecycle of event planning, booking, and management. Designed for seamless interaction between everyday users, event planning companies, administrative staff, and internal workers, the platform provides a centralized ecosystem where memorable moments are conceptualized, booked, and executed effortlessly. The application integrates secure online payments, automated email notifications, detailed analytics dashboards, and robust role-based verification workflows.",
        project_duration: "3 Months",
        team_size: "Due Project",
        status: "Completed",
        img: `${EventManagement}`,
        project_overview: "The Event Management Web Application (Adhithi / EventFlow) is a full-stack platform built with React, Node.js, Express, and MongoDB that simplifies the entire event planning and booking lifecycle. By connecting clients, event companies, staff, and administrators into a unified ecosystem, the platform streamlines operations from initial enquiry to final execution. The application operates across four dedicated portals. The User Portal enables clients to discover categorized events, submit enquiries, securely pay via Razorpay or COD, and track booking history with digital receipts. The Event Management Panel allows event organizers to register their companies, undergo admin verification, and manage their service portfolios and bookings. Additionally, the Staff Dashboard empowers team members to review client enquiries, manage statuses, and suggest event options based on budget. Finally, the Admin Panel serves as the central command center for overseeing platform growth, reviewing corporate verification files, monitoring multi-portal user lists, and analyzing revenue through interactive charts.",
        key_features: [
            "User authentication & role-based access (Users, Event Managers, Staff, Admin)",
            "Create, view, update, and manage events across categories and locations",
            "Event booking and enquiry management with flexible payment options (Razorpay & COD)",
            "Automated email notifications for user sign-ups, OTP verification, booking confirmations, and digital receipts",
            "Admin and Event Manager dashboards for monitoring revenue statistics, managing users, reviewing verification documents, and tracking analytics",
            "Staff dashboard to handle client enquiries and suggest budget-friendly events"
        ],
        techStack: [
            { title: "React JS", description: "Frontend" },
            { title: "Node JS", description: "Backend" },
            { title: "Express JS", description: "backend Framework" },
            { title: "MongoDB", description: "Database" },
            { title: "Tailwind CSS", description: "Styling" },
            { title: "Stripe", description: "Payment Gateway" },
            { title: "Nodemailer", description: "Email Service" },
            { title: "JWT", description: "Authentication" },
        ],
        project_timeline: [
            {
                title: "Planing & Research",
                time: "1 Weak",
                description: "Understand requirements, plan features, set up the development environment."
            },
            {
                title: "Frontend Development",
                time: "2 Weak",
                description: "Built the Ul with React.js and Tailwind CSS, implemented responsive design."
            },
            {
                title: "Backend Development",
                time: "2 Weak",
                description: "Created APIs with Node.js & Express, connected MongoDB, implemented authentication."
            },
            {
                title: "Integration & Testing",
                time: "1 Weak",
                description: "Integrated frontend and backend, tested features fixed bugs, deployed to production."
            }
        ],
        link: "https://event-management-one-mauve.vercel.app",
        code_link: "https://github.com/MidhunSreekkuttan/Event-Management"
    },
    {
        id: 2,
        name: "Chat App",
        project_type: "Full Stack Project",
        description: "The MERN Chat Application is a modern, responsive, and feature-rich real-time communication platform designed to deliver a smooth and secure messaging experience. Built using MongoDB, Express.js, React, and Node.js, the application combines a sleek, dark-themed Tailwind CSS v4 interface with robust backend architecture. It features secure JWT-based authentication stored in HTTP-only cookies, OTP-driven email password recovery via Nodemailer, and seamless profile management with cloud image uploads handled by Multer and Cloudinary. Powered by Socket.io for live connectivity and TanStack React Query for efficient data caching, users can instantly exchange text and images, view live online statuses, and navigate effortlessly across both desktop and mobile devices.",
        project_duration: "1 Weak",
        team_size: "Solo Project",
        status: "Completed",
        img: `${ChatApp}`,
        project_overview: "The MERN Chat Application is structured as a full-stack real-time communication platform split into a modular client-server architecture. The backend, built with Node.js, Express, and MongoDB, handles secure RESTful endpoints for user registration, JWT authentication, profile customization, and message history storage. It integrates Socket.io for live bi-directional event emission, Multer and Cloudinary for media uploads, and Nodemailer for OTP-based account recovery. On the frontend, a Vite-powered React application utilizes TanStack React Query for efficient server state caching and background synchronization, while Tailwind CSS v4 drives a fully responsive, dark-themed user interface equipped with custom mobile layouts, toast alerts, and interactive loading states.",
        key_features: [
            "Secure User Authentication: Implements robust signup and login functionality using JSON Web Tokens (JWT) stored safely in HTTP-only cookies, secured via password hashing (Bcrypt) and custom validation middleware.",
            "OTP-Based Password Recovery: Features an automated email verification workflow for resetting passwords using a 6-digit OTP generated by the backend and delivered via Nodemailer.",
            "Real-Time Messaging & Presence: Powered by Socket.io to deliver instant, bi-directional messages and live online/offline user status tracking across connected clients.",
            "Cloud Media & Profile Management: Enables users to upload and update profile pictures as well as share images directly in chats, handled securely through Multer memory storage and Cloudinary.",
            "Optimized Server State Management: Utilizes TanStack React Query (React Query) for efficient API caching, automatic background data synchronization, and instant UI updates.",
            "Responsive Dark-Themed UI: Built with Tailwind CSS v4 and Lucide React icons, featuring a modern dark-mode aesthetic, mobile-optimized layouts, keyboard navigation shortcuts, and custom toast notifications."
        ],
        techStack: [
            { title: "React JS", description: "Frontend" },
            { title: "Node JS", description: "Backend" },
            { title: "Express JS", description: "backend Framework" },
            { title: "MongoDB", description: "Database" },
            { title: "Socket.io", description: "Real time communication" },
            { title: "Tailwind CSS", description: "Styling" },
            { title: "Nodemailer", description: "Email Service" },
            { title: "JWT", description: "Authentication" },
            { title: "Cloudinary", description: "cloud service combination for handling file uploads" },
        ],
        project_timeline: [
            {
                title: "Planing & Research",
                time: "1 Day",
                description: "Understand requirements, plan features, set up the development environment."
            },
            {
                title: "Frontend Development",
                time: "2 Days",
                description: "Built the Ul with React.js and Tailwind CSS, implemented responsive design."
            },
            {
                title: "Backend Development",
                time: "2 Days",
                description: "Created APIs with Node.js & Express, connected MongoDB, implemented authentication."
            },
            {
                title: "Socket.IO Server Development",
                time: "1 Days",
                description: "Created Functions with Node.js & Socket.IO, Implemented Real time communication."
            },
            {
                title: "Integration & Testing",
                time: "1 Day",
                description: "Integrated frontend and backend, tested features fixed bugs, deployed to production."
            }
        ],
        link: "https://real-time-chat-app-7sa0.onrender.com",
        code_link: "https://github.com/MidhunSreekkuttan/chat-app"
    },
    {
        id: 3,
        name: "Discord Bot",
        project_type: "Bot Project",
        description: "Discord Moderation Bot is a feature-rich Discord bot built using Node.js, discord.js, and discord-player that combines robust server administration with seamless audio playback. Designed with modular slash commands, it empowers moderators with tools to /kick, /ban, /timeout, and /clear messages efficiently while offering utility commands like /userinfo and /serverinfo to keep server members informed. On the entertainment side, the bot features a comprehensive suite of music playback commands—such as /play, /pause, /skip, /queue, and custom playlist management via playlists.json—leveraging discord-player extractors and yt-dlp to ensure smooth, high-quality audio streaming from external sources.",
        project_duration: "1 Day",
        team_size: "Solo Project",
        status: "Completed",
        img: `${DiscordBot}`,
        project_overview: "This Discord moderation and music bot is a feature-rich, modular Node.js application built using discord.js and discord-player. Designed for comprehensive server management, it provides administrators and moderators with a full suite of administrative commands—including /kick, /ban, /unban, /timeout, and /clear—alongside useful utility tools like /userinfo and /serverinfo. Beyond moderation, the bot delivers an advanced music streaming experience, supporting high-quality audio playback via custom yt-dlp stream loading, queue control commands, and local playlist persistence using playlists.json. With clean architecture, robust slash command handling, and automated binary management, it offers a reliable, all-in-one solution for community engagement and server control.",
        key_features: [
            "Robust Moderation Suite: Includes slash commands like /kick, /ban, /unban, /timeout, and /clear to efficiently manage users, enforce rules, and prune channel messages with built-in permission checks.",
            "Server Utility Tools: Offers /userinfo and /serverinfo commands to quickly display detailed information about server members, roles, creation dates, and server configurations.",
            "Advanced Music Playback: Powered by discord-player and yt-dlp, allowing users to stream high-quality music and playlists via /play, /pause, /resume, /skip, /stop, /queue, and /nowplaying.",
            "Custom Local Playlists: Features a /playlist command system (create, load, delete, list) that saves user playlists locally in playlists.json for easy retrieval and queue restoration.",
            "Modular Slash Command Architecture: Cleanly organized codebase with separate directories for commands, utilities, and event handlers, making it easy to maintain and expand.",
            "Automated Setup & Stream Loading: Includes auto-downloading of the yt-dlp binary, custom stream handlers (stream-loader.js) for reliable audio extraction, and robust error/reconnection handling."
        ],
        techStack: [
            { title: "Node JS", description: "Backend" }
        ],
        project_timeline: [
            {
                title: "Planing & Research",
                time: "1 Hour",
                description: "Understand requirements, plan features, set up the development environment."
            },
            {
                title: "Discord Library Setup",
                time: "2 Hours",
                description: "SetUp the Configurations"
            },
            {
                title: "Music Framework",
                time: "2 Hours",
                description: "Created APIs with Node.js implemented Music fecility."
            },
            {
                title: "Slash Commants",
                time: "2 Hours",
                description: "Integrated Slash commants with ths backend, tested features fixed bugs."
            }
        ],
        link: "",
        code_link: "https://github.com/MidhunSreekkuttan/Discord-Bot"
    },
    {
        id: 4,
        name: "Task Flow",
        project_type: "Full Stack Project",
        description: "TaskFlow is a modern, full-stack task management application designed for seamless daily productivity and a polished user experience. Built on a robust MERN stack architecture, it pairs a responsive React 19 frontend—styled with Tailwind CSS v4 and powered by TanStack React Query for instantaneous, zero-latency UI updates—with a secure Express.js and MongoDB backend. The application features secure JWT-based authentication, a complete password recovery workflow via Nodemailer, and profile management with cloud image uploads through Cloudinary. With intuitive task categorization for Today and Upcoming schedules, mobile-first layouts, and smooth navigation, TaskFlow delivers a fast, reliable, and delightful tool for staying on top of your daily goals.",
        project_duration: "3 Days",
        team_size: "Solo Project",
        status: "Completed",
        img: `${TaskFlow}`,
        project_overview: "TaskFlow is a modern, full-stack task management web application built to streamline daily productivity through a fast, responsive, and intuitive interface. Leveraging a robust MERN stack architecture, it pairs a React 19 and Tailwind CSS v4 frontend—enhanced with TanStack React Query for zero-latency optimistic updates—with a secure Express.js and MongoDB backend. The platform provides comprehensive user features, including secure JWT authentication, a complete password recovery system via Nodemailer, profile management with Cloudinary image integration, and clean task categorization for Today and Upcoming schedules.",
        key_features: [
            "Secure Authentication & Management: User registration and login protected by JSON Web Tokens (JWT) and bcrypt password hashing, accompanied by a complete Forgot/Reset Password workflow via Nodemailer.",
            "Optimized Task Operations: Create, view, and delete tasks categorized intuitively between Today and Upcoming schedules.",
            "Zero-Latency Optimistic UI: Instant status toggling and deletions powered by TanStack React Query, ensuring zero perceived lag for the user.",
            "Cloud Profile Integration: Seamless profile updates with custom bio, phone, and location fields, plus high-performance profile picture uploads integrated with Cloudinary and Multer.",
            "Responsive Mobile-First UI: A sleek, adaptive interface built with Tailwind CSS v4 featuring mobile navigation drawers, quick-search filtering, and custom toast notifications."
        ],
        techStack: [
            { title: "React JS", description: "Frontend" },
            { title: "Node JS", description: "Backend" },
            { title: "Express JS", description: "backend Framework" },
            { title: "MongoDB", description: "Database" },
            { title: "Tailwind CSS", description: "Styling" },
            { title: "Nodemailer", description: "Email Service" },
            { title: "JWT", description: "Authentication" },
            { title: "Cloudinary", description: "cloud service combination for handling file uploads" },
        ],
        project_timeline: [
            {
                title: "Planing & Research",
                time: "1 Hour",
                description: "Understand requirements, plan features, set up the development environment."
            },
            {
                title: "Frontend Development",
                time: "5 Hours",
                description: "Built the Ul with React.js and Tailwind CSS, implemented responsive design."
            },
            {
                title: "Backend Development",
                time: "1 Days",
                description: "Created APIs with Node.js & Express, connected MongoDB, implemented authentication."
            },
            {
                title: "Optimistic UI Update",
                time: "1 Day",
                description: "Integrated Optimistic UI Update with ths Tanstack Query, tested features fixed bugs."
            }
        ],
        link: "https://to-do-app-iota-lilac.vercel.app",
        code_link: "https://github.com/MidhunSreekkuttan/To-Do-App"
    },
    {
        id: 5,
        name: "Adhithi EventManagement",
        project_type: "Frontend",
        description: "Adhithi Catering & Events is a full-stack, server-side rendered web application designed to showcase premium catering and bespoke event management services across all 14 districts of Kerala. Built with a modern tech stack featuring Node.js, Express, React 19, Vite, and Tailwind CSS, the platform seamlessly blends traditional Kerala culinary heritage—such as royal 28-dish plantain leaf sadyas and Malabar banquets—with a high-touch digital experience. It includes interactive tools like an event planning cost calculator, a canonical sadya dish explorer, a digital menu card lightbox, multi-page routing for services, about, and contact workflows, and an instant WhatsApp concierge integration to streamline client bookings and proposals.",
        project_duration: "3 Days",
        team_size: "Solo Project",
        status: "Completed",
        img: `${Adhithi}`,
        project_overview: "Adhithi Catering & Events is a server-side rendered (SSR) web application built for a premium catering and event management brand operating across all 14 districts of Kerala. The platform merges traditional Kerala culinary heritage (such as royal 28-dish plantain leaf sadyas and Malabar banquets) with a modern, high-touch digital concierge experience.",
        key_features: [
            "Monorepo Architecture: Uses npm workspaces (frontend and backend) to manage both client and server packages cohesively under a single repository (package.json).",
            "Backend: Built with Node.js and Express.js, featuring custom server-side rendering (SSR) integration, security hardening (x-powered-by disabled), and an automated ping utility to keep cloud instances active (render.com).",
            "Frontend: Developed using React 19 and React Router DOM v7, styled with utility classes via a custom-configured Tailwind CSS setup matching design tokens.",
            "Build & Development Tooling: Powered by Vite (supporting both client bundling and SSR compilation via entry-server.jsx), with code linting managed by Oxlint.",
            "Theme System: Fully reactive light/dark mode engine (ThemeProvider) utilizing useSyncExternalStore for seamless hydration matching between server and client without flicker."
        ],
        techStack: [
            { title: "React JS", description: "Frontend" },
            { title: "Node JS", description: "Backend" },
            { title: "Express JS", description: "backend Framework" },
            { title: "Tailwind CSS", description: "Styling" },
        ],
        project_timeline: [
            {
                title: "Planing & Research",
                time: "1 Hour",
                description: "Understand requirements, plan features, set up the development environment."
            },
            {
                title: "Frontend Disign",
                time: "5 Hours",
                description: "Planing the Ul, implemented responsive design."
            },
            {
                title: "Frontend Development",
                time: "1 Days",
                description: "Built the Ul with React.js and Tailwind CSS, implemented responsive design."
            },
            {
                title: "Backend Development",
                time: "1 Day",
                description: "Built with Node.js and Express.js, featuring custom server-side rendering (SSR) integration, security hardening (x-powered-by disabled), and an automated ping utility to keep cloud instances active (render.com)."
            }
        ],
        link: "https://adhithi-eventmanagement.vercel.app",
        code_link: ""
    },
    {
        id: 6,
        name: "QR Card Studio",
        project_type: "Frontend",
        description: "QR Card Studio is a modern, client-side web application built with React 19, Vite, and Tailwind CSS v4 for designing, previewing, and exporting customizable, print-ready QR code cards. Designed for creators, brands, and businesses, it provides real-time customization of dot-matrix patterns, outer and inner corner eye geometries, foreground color themes, custom uppercase card labels, and center logo cutouts. Powered by qr-code-styling with High (H) error correction and real-time character capacity validation, the studio ensures reliable scannability while supporting crisp 3x PNG, A4 PDF, and Square PDF exports completely in the browser without any backend dependency.",
        project_duration: "2 Days",
        team_size: "Solo Project",
        status: "Completed",
        img: `${QRCardStudio}`,
        project_overview: "QR Card Studio is a zero-backend, browser-based QR design and export tool structured around a modular React 19 architecture. The application pairs a comprehensive customization control panel with a sticky, real-time card preview rendered internally at 3x resolution (840×840px) via qr-code-styling. Users can switch between four data module patterns, customize inner and outer eye shapes, select preset colors or enter custom hex values, and embed either preset monochrome Lucide icons or uploaded SVG/PNG/WebP logos with automatic canvas-based color tinting. For physical and digital distribution, html-to-image and jsPDF work together to capture high-density 3x PNGs as well as centered A4 and 150mm × 150mm Square print-ready PDFs directly on the client side.",
        key_features: [
            "Real-Time Live Preview: Instant visual updates for QR content, dot-matrix styles (Dots, Rounded, Classy, Square), and outer/inner corner eye geometries.",
            "Custom Brand & Center Logo Cutouts: Supports built-in monochrome preset icons as well as custom SVG, PNG, JPG, and WebP uploads with automatic canvas color-tinting.",
            "Fail-Safe Scannability & Capacity Validation: Enforces Error Correction Level H (30% recovery) alongside live input validation to prevent data overflow.",
            "Multi-Format Print-Ready Exports: Generates 3x high-resolution PNGs via html-to-image and centered A4 or 150mm × 150mm Square PDFs via jsPDF.",
            "Zero-Backend Privacy-First Architecture: Runs 100% client-side in the browser with no external servers, accounts, or paywalls."
        ],
        techStack: [
            { title: "React JS", description: "Frontend" },
            { title: "Tailwind CSS", description: "Styling" },
        ],
        project_timeline: [
            {
                title: "Planning & UI Architecture",
                time: "2 Hours",
                description: "Designed the split-screen customization studio, default color swatches, and modular component structure."
            },
            {
                title: "QR Canvas & Logo Engine",
                time: "5 Hours",
                description: "Integrated qr-code-styling with ECC High (H), live capacity validation, and HTML5 Canvas logo rasterization/tinting."
            },
            {
                title: "Customization Controls & Live Preview",
                time: "4 Hours",
                description: "Built interactive controls for dot/eye geometry, hex color validation, preset icons, and customizable card labels."
            },
            {
                title: "3x PNG & PDF Export Pipeline",
                time: "3 Hours",
                description: "Implemented high-density PNG capture with html-to-image and centered A4/Square PDF generation using jsPDF."
            }
        ],
        link: "https://qr-code-generator-orpin-eight.vercel.app",
        code_link: "https://github.com/MidhunSreekkuttan/QR_Code-generator"
    },
    {
        id: 7,
        name: "WorkPilot",
        project_type: "Full Stack Project",

        description: "WorkPilot is a modern, full-stack, multi-tenant team collaboration and project management platform designed to streamline workspace management, project organization, task tracking, and real-time team communication. Built using a decoupled three-service architecture, the platform provides dedicated experiences for workspace managers and members, enabling teams to collaborate efficiently through project discussions, direct messaging, task assignments, live notifications, and centralized file management. It integrates secure authentication, role-based access control, email invitations, Kanban task boards, activity tracking, and real-time presence into a unified collaborative ecosystem.",

        project_duration: "Ongoing",
        team_size: "Personal Project",
        status: "Deployed",

        img: `${WorkPilot}`,

        project_overview: "WorkPilot is a real-time collaborative workspace and project management application built with React, Django REST Framework, Node.js, Socket.IO, and PostgreSQL. The platform enables users to create or join multiple workspaces, connect with other users, manage projects, assign tasks, and communicate seamlessly. It provides two distinct workspace roles: Managers and Members. Managers can configure workspaces, invite teammates through time-limited email invitation codes, manage memberships, create projects, assign tasks, and monitor team progress. Members can access their assigned tasks, update task statuses, participate in project discussions, and optionally upload task-related files. The platform also includes a Friends Network for discovering users and sending connection requests, one-to-one direct messaging, project discussion threads, live online presence, typing indicators, read receipts, and real-time notifications. Its decoupled architecture separates Django-powered business logic and REST APIs from the dedicated Node.js and Socket.IO real-time communication service, while PostgreSQL manages the application's relational data.",

        key_features: [
            "Secure user authentication with email/password registration, Google OAuth 2.0, JWT authentication, HttpOnly cookies, and rotating refresh tokens",

            "Multi-tenant workspace management supporting multiple workspaces with separate Manager and Member roles",

            "Workspace invitations through email using time-limited invitation tokens, with invitation acceptance, decline, and revocation workflows",

            "Friends and teammate discovery using email addresses and username handles, including friend requests, acceptance, decline, and removal",

            "Project management with workspace-based project creation, member management, project overview, and progress tracking",

            "Task management with Kanban boards, table views, task assignments, priorities, deadlines, status transitions, and filtering",

            "Task collaboration with comments, @mentions, notifications, and optional file attachments up to 30 MB",

            "Centralized workspace and project file libraries with secure downloads and in-browser image, text, and PDF previews",

            "One-to-one direct messaging and project discussion threads with real-time message broadcasting, read receipts, and attachment previews",

            "Live online presence, typing indicators, multi-tab connection tracking, and automatic reconnection synchronization using Socket.IO",

            "Real-time in-app notifications with customizable notification preferences and automated task deadline reminders",

            "Workspace activity audit trails and analytics dashboards for monitoring team and project activities",

            "Client-side server-state caching and persistence using TanStack Query and IndexedDB",

            "Containerized development environment using Docker and Docker Compose"
        ],

        techStack: [
            { title: "React JS", description: "Frontend Development" },
            { title: "Tailwind CSS", description: "UI Styling" },
            { title: "Python", description: "Backend Programming Language" },
            { title: "Django", description: "Core Backend Framework" },
            { title: "Django REST Framework", description: "REST API Development" },
            { title: "Node JS", description: "Real-Time Service Runtime" },
            { title: "Express JS", description: "Real-Time Service Framework" },
            { title: "Socket.io", description: "Real-Time Communication" },
            { title: "PostgreSQL", description: "Relational Database" },
            { title: "SimpleJWT", description: "Authentication & Token Management" },
            { title: "IndexedDB", description: "Client-side Data Persistence" },
            { title: "Docker", description: "Application Containerization" },
        ],

        project_timeline: [
            {
                title: "Planning & System Architecture",
                time: "Development Phase",
                description: "Defined the platform requirements, designed the multi-tenant workspace structure, established Manager and Member roles, and planned the decoupled React, Django, Node.js, and PostgreSQL architecture."
            },
            {
                title: "Backend Development",
                time: "Development Phase",
                description: "Developed Django REST APIs, authentication, workspace management, role-based permissions, project management, task workflows, friendships, notifications, and file management."
            },
            {
                title: "Frontend Development",
                time: "Development Phase",
                description: "Built the React application with responsive dashboards, workspace layouts, manager and member interfaces, project management views, task boards, chat interfaces, and reusable components."
            },
            {
                title: "Real-Time Service Integration",
                time: "Integration Phase",
                description: "Implemented a dedicated Node.js and Socket.IO gateway for direct messaging, project discussions, typing indicators, online presence, notifications, and communication between the Django and Node.js services."
            },
            {
                title: "Testing & Deployment",
                time: "Deployment Phase",
                description: "Implemented backend and real-time service tests, performed frontend linting and production builds, containerized the application using Docker Compose, and configured deployment across Vercel, Render, and Neon PostgreSQL."
            }
        ],

        link: "https://work-pilot-topaz.vercel.app",
        code_link: "https://github.com/MidhunSreekkuttan/WorkPilot"
    },
]

export const skillsData = [
    {
        id: 1,
        name: "React JS",
        description: "Hooks, Context API, Custom Components"
    },
    {
        id: 2,
        name: "JavaScript",
        description: "ES6+, Async/Await, DOM Manipulation"
    },
    {
        id: 3,
        name: "GSAP",
        description: "ScrollTrigger, Timelines, Complex Animations"
    },
    {
        id: 4,
        name: "Node.js",
        description: "Express, RESTful APIs, Backend Logic"
    },
    {
        id: 5,
        name: "Tailwind CSS",
        description: "Utility-first, Responsive Design, Flexbox"
    },
    {
        id: 6,
        name: "Git",
        description: "Version Control, Branching, Merging"
    },
    {
        id: 7,
        name: "GitHub",
        description: "Repositories, Pull Requests, Actions"
    },
    {
        id: 8,
        name: "MongoDB",
        description: "NoSQL, Mongoose, Aggregation Pipelines"
    },
    {
        id: 9,
        name: "Cloudinary",
        description: "Media Management, Image Optimization, Uploads"
    },
    {
        id: 10,
        name: "JSON Web Token (JWT)",
        description: "Authentication, Stateless Sessions, Secure Claims"
    },
    {
        id: 11,
        name: "ImageKit",
        description: "Real-time Image Optimization, CDN Delivery, Media Storage"
    },
    {
        id: 12,
        name: "Postman API",
        description: "Endpoint Testing, Request Collections, Environments"
    },
    {
        id: 13,
        name: "Payment Gateways",
        description: "Stripe/Razorpay Integration, Webhooks, Secure Transactions"
    },
    {
        id: 14,
        name: "Authorization",
        description: "Role-based Access Control (RBAC), Protected Routes, Middleware"
    },
    {
        id: 15,
        name: "Password Hashing",
        description: "Bcrypt, Salting, Secure Credential Storage"
    },

];

export const languagesData = [
    {
        id: 1,
        name: "React",
        icon: FaReact,
        color: "text-blue-500",
        shadow: "hover:shadow-blue-500/40"
    },
    {
        id: 2,
        name: "JavaScript",
        icon: SiJavascript,
        color: "text-yellow-400",
        shadow: "hover:shadow-yellow-400/20"
    },
    {
        id: 3,
        name: "Python",
        icon: SiPython,
        color: "text-blue-400",
        shadow: "hover:shadow-blue-400/40"
    },
    {
        id: 4,
        name: "Django",
        icon: SiDjango,
        color: "text-green-500",
        shadow: "hover:shadow-green-500/40"
    },
    {
        id: 5,
        name: "HTML5",
        icon: FaHtml5,
        color: "text-orange-500",
        shadow: "hover:shadow-orange-500/40"
    },
    {
        id: 6,
        name: "Tailwind CSS",
        icon: SiTailwindcss,
        color: "text-blue-500",
        shadow: "hover:shadow-blue-500/40"
    },
    {
        id: 7,
        name: "CSS3",
        icon: FaCss3Alt,
        color: "text-violet-500",
        shadow: "hover:shadow-violet-500/40"
    },
    {
        id: 8,
        name: "Bootstrap",
        icon: FaBootstrap,
        color: "text-violet-600",
        shadow: "hover:shadow-violet-700/40"
    },
    {
        id: 9,
        name: "Jquery",
        icon: SiJquery,
        color: "text-blue-400",
        shadow: "hover:shadow-blue-400/40"
    },

];