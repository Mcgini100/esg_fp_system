# Technology Stack Documentation

## Overview
The ESG-FP Real-Time Monitoring System is built on a modern, scalable technology stack designed for real-time data processing, analytics, and user management.

## Frontend Stack

### Core Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.0.4 | React framework with App Router for server-side rendering and routing |
| **React** | 18.2.0 | UI library for building component-based interfaces |
| **React DOM** | 18.2.0 | DOM rendering for React components |

### Styling & UI
| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 3.4.0 | Utility-first CSS framework for rapid UI development |
| **Lucide React** | 0.303.0 | Comprehensive icon library with 1000+ icons |
| **Recharts** | 2.10.3 | Composable charting library built on D3 |

### State Management & Data Fetching
| Technology | Version | Purpose |
|------------|---------|---------|
| **Axios** | 1.6.2 | Promise-based HTTP client for API requests |
| **SWR** | 2.2.4 | React hooks for data fetching with caching |
| **React Hooks** | 18.2.0 | Built-in hooks for state and lifecycle management |

### Real-time Communication
| Technology | Version | Purpose |
|------------|---------|---------|
| **Socket.io-client** | 4.5.0 | WebSocket client for real-time notifications |

### Utilities
| Technology | Version | Purpose |
|------------|---------|---------|
| **date-fns** | 3.0.6 | Modern JavaScript date utility library |
| **react-hot-toast** | 2.4.0 | Lightweight toast notifications |

## Backend Stack

### Core Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18.x | JavaScript runtime for server-side execution |
| **Express.js** | 4.18.2 | Web framework for building RESTful APIs |
| **Mongoose** | 8.0.3 | MongoDB ODM for schema modeling and validation |

### Database
| Technology | Version | Purpose |
|------------|---------|---------|
| **MongoDB** | 6.0+ | NoSQL database for flexible document storage |
| **MongoDB Atlas** | - | Cloud database service (optional) |

### Authentication & Security
| Technology | Version | Purpose |
|------------|---------|---------|
| **bcryptjs** | 2.4.3 | Password hashing and encryption |
| **jsonwebtoken** | 9.0.2 | JWT generation and verification |
| **helmet** | 7.1.0 | Security headers middleware |
| **cors** | 2.8.5 | Cross-origin resource sharing |
| **express-rate-limit** | 7.1.5 | Rate limiting to prevent brute force |

### Real-time Communication
| Technology | Version | Purpose |
|------------|---------|---------|
| **Socket.io** | 4.5.0 | WebSocket server for real-time notifications |

### Utilities
| Technology | Version | Purpose |
|------------|---------|---------|
| **dotenv** | 16.3.1 | Environment variable management |
| **compression** | 1.7.4 | Response compression |
| **morgan** | 1.10.0 | HTTP request logging |
| **express-validator** | 7.0.1 | Input validation and sanitization |

## Development Tools

### Build Tools
| Technology | Version | Purpose |
|------------|---------|---------|
| **PostCSS** | 8.4.32 | CSS processing for Tailwind |
| **Autoprefixer** | 10.4.16 | CSS vendor prefixing |
| **Next.js SWC** | - | Rust-based compiler for fast builds |

### Package Managers
| Technology | Version | Purpose |
|------------|---------|---------|
| **npm** | 9.x | Node package manager |
| **yarn** | 1.22.x | Alternative package manager (optional) |

### Version Control
| Technology | Purpose |
|------------|---------|
| **Git** | Source code version control |
| **GitHub** | Repository hosting and collaboration |

## DevOps & Deployment

### Containerization
| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization for consistent environments |
| **Docker Compose** | Multi-container orchestration |

### Environment Configuration