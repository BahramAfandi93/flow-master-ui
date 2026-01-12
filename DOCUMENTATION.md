# FlowMaster - Comprehensive Technical Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Architecture](#3-project-architecture)
4. [Application Routes](#4-application-routes)
5. [Core Features](#5-core-features)
6. [Hydraulic Calculation Engine](#6-hydraulic-calculation-engine)
7. [Internationalization (i18n)](#7-internationalization-i18n)
8. [Component Documentation](#8-component-documentation)
9. [Design System](#9-design-system)
10. [Getting Started](#10-getting-started)
11. [Future Enhancements](#11-future-enhancements)

---

## 1. Project Overview

**FlowMaster** is a professional-grade hydraulic calculation web application designed for civil engineers to design and verify stormwater and sanitary infrastructure. The application provides engineering-accurate calculations using industry-standard methodologies, particularly the **Manning equation**.

### Key Value Propositions

- **Engineering Precision**: Implements industry-standard hydraulic formulas
- **Multiple Structure Support**: Handles pipes, culverts, and open channels
- **Design Verification**: Automatic pass/fail checks for design criteria
- **Multi-language Support**: Available in English, Azerbaijani, and Russian
- **Professional Interface**: Clean, minimalistic design focused on usability

---

## 2. Technology Stack

### Frontend Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| React | ^18.3.1 | UI component library |
| TypeScript | - | Type-safe JavaScript |
| Vite | - | Build tool and dev server |

### Styling & UI
| Technology | Version | Purpose |
|------------|---------|---------|
| Tailwind CSS | - | Utility-first CSS framework |
| shadcn/ui | - | Pre-built accessible components |
| Lucide React | ^0.462.0 | Icon library |

### State Management & Data
| Technology | Version | Purpose |
|------------|---------|---------|
| React Query | ^5.83.0 | Server state management |
| React Hook Form | ^7.61.1 | Form management |
| Zod | ^3.25.76 | Schema validation |

### Internationalization
| Technology | Version | Purpose |
|------------|---------|---------|
| i18next | ^25.7.3 | i18n framework |
| react-i18next | ^16.5.0 | React bindings for i18next |
| i18next-browser-languagedetector | ^8.2.0 | Auto language detection |

### Routing & Navigation
| Technology | Version | Purpose |
|------------|---------|---------|
| React Router DOM | ^6.30.1 | Client-side routing |

### Notifications
| Technology | Version | Purpose |
|------------|---------|---------|
| Sonner | ^1.7.4 | Toast notifications |

---

## 3. Project Architecture

### Directory Structure

```
src/
├── assets/                    # Static assets (images)
│   └── hero-bg.jpg           # Hero section background
├── components/               # React components
│   ├── calculator/          # Calculator-specific components
│   │   ├── inputs/          # Input form components per structure type
│   │   │   ├── BoxCulvertInputs.tsx
│   │   │   ├── CircularPipeInputs.tsx
│   │   │   ├── RectangularChannelInputs.tsx
│   │   │   ├── TrapezoidalChannelInputs.tsx
│   │   │   └── TriangularChannelInputs.tsx
│   │   ├── InputPanel.tsx     # Generic input panel
│   │   ├── ResultsPanel.tsx   # Results display component
│   │   └── StructureSelector.tsx  # Structure type selection
│   ├── ui/                   # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── ... (50+ UI components)
│   ├── Features.tsx          # Features section component
│   ├── Footer.tsx            # Footer component
│   ├── Header.tsx            # Navigation header
│   ├── Hero.tsx              # Hero section component
│   ├── LanguageSwitcher.tsx  # Language dropdown selector
│   └── NavLink.tsx           # Navigation link component
├── hooks/                    # Custom React hooks
│   ├── use-mobile.tsx        # Mobile detection hook
│   └── use-toast.ts          # Toast hook
├── i18n/                     # Internationalization
│   ├── index.ts              # i18n configuration
│   └── locales/              # Translation files
│       ├── az.json           # Azerbaijani translations
│       ├── en.json           # English translations
│       └── ru.json           # Russian translations
├── lib/                      # Utility libraries
│   ├── hydraulics.ts         # Hydraulic calculation engine
│   └── utils.ts              # General utilities
├── pages/                    # Page components
│   ├── Auth.tsx              # Authentication page
│   ├── Calculator.tsx        # Main calculator page
│   ├── Index.tsx             # Landing page
│   └── NotFound.tsx          # 404 page
├── App.tsx                   # Root application component
├── App.css                   # Application styles
├── index.css                 # Global styles and design tokens
└── main.tsx                  # Application entry point
```

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        App.tsx (Root)                           │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              React Query + Tooltip Provider                │ │
│  │  ┌──────────────────────────────────────────────────────┐ │ │
│  │  │                    BrowserRouter                      │ │ │
│  │  │  ┌─────────┐ ┌─────────┐ ┌────────────┐ ┌─────────┐ │ │ │
│  │  │  │  Index  │ │  Auth   │ │ Calculator │ │NotFound │ │ │ │
│  │  │  │   /     │ │  /auth  │ │/calculator │ │   /*    │ │ │ │
│  │  │  └─────────┘ └─────────┘ └────────────┘ └─────────┘ │ │ │
│  │  └──────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Application Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `Index` | Landing page with hero, features, and footer |
| `/auth` | `Auth` | Authentication page (Google OAuth + Guest access) |
| `/calculator` | `Calculator` | Main hydraulic calculator application |
| `/*` | `NotFound` | 404 error page for unmatched routes |

---

## 5. Core Features

### 5.1 Structure Types Supported

The calculator supports **7 hydraulic structure types**:

| Structure Type | Key | Description |
|----------------|-----|-------------|
| Circular Pipe | `circular_pipe` | Storm/sanitary sewer pipes |
| Circular Culvert | `circular_culvert` | Road crossing culverts |
| Box Culvert | `box_culvert` | Rectangular concrete culverts |
| Rectangular Channel | `rectangular_channel` | Open channels with vertical sides |
| Trapezoidal Channel | `trapezoidal_channel` | Open channels with sloped sides |
| Triangular Channel | `triangular_channel` | V-shaped drainage channels |
| Arc Channel | `arc_channel` | *Coming soon* |

### 5.2 Input Parameters

#### Common Parameters (All Structures)
- **Slope (S)**: Hydraulic gradient (m/m)
- **Manning's n**: Roughness coefficient
- **Design Flow** *(optional)*: Target flow rate for verification (L/s)

#### Circular Pipe/Culvert
- **Diameter**: Pipe diameter (mm)
- **Length**: Pipe length (m)
- **Material**: Pipe material (affects Manning's n)

#### Box Culvert
- **Width**: Internal width (mm)
- **Height**: Internal height (mm)
- **Length**: Culvert length (m)
- **Inlet Type**: Headwall, projecting, etc.

#### Rectangular Channel
- **Width**: Channel bottom width (m)
- **Depth**: Water depth (m)
- **Channel Length**: Length of channel (m)

#### Trapezoidal Channel
- **Bottom Width**: Channel bottom width (m)
- **Side Slope**: Horizontal to vertical ratio (z:1)
- **Depth**: Water depth (m)
- **Channel Length**: Length of channel (m)

#### Triangular Channel
- **Side Slope**: Horizontal to vertical ratio (z:1)
- **Depth**: Water depth (m)
- **Channel Length**: Length of channel (m)

### 5.3 Output Results

| Parameter | Unit | Description |
|-----------|------|-------------|
| Full Flow Capacity | m³/s | Maximum flow at full pipe/channel |
| Full Flow Velocity | m/s | Velocity at full flow condition |
| Wetted Area | m² | Cross-sectional flow area |
| Wetted Perimeter | m | Contact perimeter with conduit |
| Hydraulic Radius | m | Area / Wetted Perimeter |
| Friction Headloss | m | Energy loss due to friction |
| Filling Ratio | % | Actual depth / Full depth |
| Actual Velocity | m/s | Velocity at design flow |
| Actual Depth | m | Water depth at design flow |

### 5.4 Design Verification Checks

The system performs three automatic design checks:

| Check | Pass Criteria | Status Types |
|-------|---------------|--------------|
| **Velocity Check** | 0.6 m/s ≤ V ≤ 6.0 m/s | ✅ Success, ❌ Error |
| **Capacity Check** | Filling ratio ≤ 80% | ✅ Success, ⚠️ Warning, ❌ Error |
| **Self-Cleansing** | V ≥ 0.6 m/s | ✅ Success, ⚠️ Warning |

---

## 6. Hydraulic Calculation Engine

The calculation engine is located in `src/lib/hydraulics.ts` and implements the **Manning equation** for open channel and pipe flow.

### 6.1 Manning Equation

The fundamental equation used:

```
V = (1/n) × R^(2/3) × S^(1/2)
```

Where:
- **V** = Flow velocity (m/s)
- **n** = Manning's roughness coefficient
- **R** = Hydraulic radius (m) = A/P
- **S** = Slope (m/m)
- **A** = Cross-sectional area (m²)
- **P** = Wetted perimeter (m)

Flow rate is calculated as:
```
Q = V × A
```

### 6.2 TypeScript Interfaces

```typescript
interface PipeInputs {
  diameter: number;    // meters
  length: number;      // meters
  slope: number;       // m/m
  manningN: number;    // roughness coefficient
  designFlow?: number; // m³/s (optional)
}

interface PipeResults {
  fullFlowCapacity: number;  // m³/s
  fullFlowVelocity: number;  // m/s
  wettedArea: number;        // m²
  wettedPerimeter: number;   // m
  hydraulicRadius: number;   // m
  frictionHeadloss: number;  // m
  fillingRatio?: number;     // %
  actualVelocity?: number;   // m/s
  actualDepth?: number;      // m
}

interface ValidationResult {
  passed: boolean;
  message: string;
  type: 'success' | 'warning' | 'error';
}

interface DesignChecks {
  velocityCheck: ValidationResult;
  capacityCheck: ValidationResult;
  selfCleansingCheck: ValidationResult;
}
```

### 6.3 Core Functions

#### `calculatePipeFullFlow(inputs: PipeInputs): PipeResults`
Calculates hydraulic properties for full pipe flow conditions.

```typescript
// Example usage
const results = calculatePipeFullFlow({
  diameter: 0.3,      // 300mm
  length: 100,        // 100m
  slope: 0.01,        // 1%
  manningN: 0.013     // concrete
});
```

#### `calculatePartialFlow(...): PipeResults`
Estimates actual flow conditions when design flow is less than full capacity.

#### `performDesignChecks(results, designFlow?, maxVelocity?, minVelocity?, maxFillingRatio?): DesignChecks`
Evaluates results against engineering design criteria.

#### `getManningN(material: string): number`
Returns Manning's roughness coefficient for common materials:

| Material | Manning's n |
|----------|-------------|
| PVC | 0.009 |
| HDPE | 0.009 |
| Smooth Concrete | 0.011 |
| Steel | 0.012 |
| Concrete | 0.013 |
| Cast Iron | 0.013 |
| Clay | 0.013 |
| Rough Concrete | 0.015 |
| Corrugated Metal | 0.024 |

### 6.4 Standard Pipe Diameters

The system provides a list of standard pipe diameters (in mm):
```
100, 150, 200, 225, 250, 300, 375, 400, 450, 500,
525, 600, 675, 750, 825, 900, 1000, 1050, 1200,
1350, 1500, 1650, 1800, 2000, 2200, 2400
```

### 6.5 Hydraulic Diameter Calculations

For non-circular sections, equivalent hydraulic diameter is calculated:

**Box Culvert:**
```
Dh = (2 × W × H) / (W + H)
```

**Rectangular Channel:**
```
Dh = (4 × b × y) / (b + 2y)
```

**Trapezoidal Channel:**
```
A = (b + z×y) × y
P = b + 2×y×√(1 + z²)
Dh = 4A / P
```

**Triangular Channel:**
```
A = z × y²
P = 2×y×√(1 + z²)
Dh = 4A / P
```

---

## 7. Internationalization (i18n)

### 7.1 Supported Languages

| Language | Code | Flag |
|----------|------|------|
| English | `en` | 🇬🇧 |
| Azerbaijani | `az` | 🇦🇿 |
| Russian | `ru` | 🇷🇺 |

### 7.2 i18n Configuration

Located in `src/i18n/index.ts`:

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Imports translation JSON files
// Configures language detection and fallback
```

Features:
- **Automatic Language Detection**: Detects browser language
- **Fallback Language**: English (`en`) as default
- **Persistence**: Remembers user's language preference

### 7.3 Translation Structure

Translation files are organized by feature section:

```json
{
  "önav": { /* Navigation labels */ },
  "hero": { /* Hero section content */ },
  "features": { /* Feature descriptions */ },
  "calculator": { /* Calculator UI labels */ },
  "auth": { /* Authentication labels */ },
  "footer": { /* Footer content */ }
}
```

### 7.4 Usage in Components

```tsx
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return <h1>{t('hero.title')}</h1>;
};
```

### 7.5 Language Switcher Component

Located at `src/components/LanguageSwitcher.tsx`:

- Displays current language with flag
- Dropdown menu for language selection
- Automatically saves preference

---

## 8. Component Documentation

### 8.1 Page Components

#### `Index.tsx` - Landing Page
Composes the landing page with:
- `Header` - Navigation bar with language switcher
- `Hero` - Hero section with CTAs
- `Features` - Feature grid
- `Footer` - Footer with branding

#### `Calculator.tsx` - Calculator Application
Main calculator page with:
- Structure type selection
- Dynamic input forms
- Results panel with design checks
- PDF export button (coming soon)
- Sign-in prompt for guests

State Management:
- Uses React `useState` for all form inputs
- Separate state for each structure type's parameters
- Results and checks stored in state

#### `Auth.tsx` - Authentication Page
Features:
- Google OAuth login button
- "Continue as Guest" option
- Responsive split-screen layout
- Back to home navigation

### 8.2 Calculator Components

#### `StructureSelector.tsx`
Grid of structure type options with icons and descriptions.

Props:
```typescript
interface StructureSelectorProps {
  selectedType: StructureType | null;
  onSelect: (type: StructureType) => void;
}
```

#### `ResultsPanel.tsx`
Displays calculation results and design checks.

Props:
```typescript
interface ResultsPanelProps {
  results: PipeResults | null;
  checks: DesignChecks | null;
  hasDesignFlow: boolean;
}
```

#### Input Components
Each structure type has its own input component:
- `CircularPipeInputs.tsx`
- `BoxCulvertInputs.tsx`
- `RectangularChannelInputs.tsx`
- `TrapezoidalChannelInputs.tsx`
- `TriangularChannelInputs.tsx`

All share similar prop patterns for controlled form inputs.

### 8.3 Layout Components

#### `Header.tsx`
Navigation header with:
- Logo and brand name
- Navigation links (Features, Calculator, About)
- Language switcher
- Sign In button

#### `Hero.tsx`
Hero section with:
- Background image with gradient overlay
- Badge, title, and description
- CTA buttons
- Feature pills

#### `Features.tsx`
6-column feature grid showcasing:
- Precise Calculations
- Multiple Structure Types
- Automatic Verification
- Real-Time Results
- PDF Export
- Engineering Standards

#### `Footer.tsx`
Simple footer with:
- Logo and brand
- Tagline
- Copyright

---

## 9. Design System

### 9.1 Color Tokens

The application uses semantic color tokens defined in `index.css`:

| Token | Usage |
|-------|-------|
| `--background` | Page background |
| `--foreground` | Primary text |
| `--primary` | Brand/accent color |
| `--primary-foreground` | Text on primary |
| `--secondary` | Secondary surfaces |
| `--secondary-foreground` | Text on secondary |
| `--muted` | Muted backgrounds |
| `--muted-foreground` | Muted text |
| `--accent` | Accent highlights |
| `--accent-foreground` | Text on accent |
| `--border` | Border color |
| `--card` | Card backgrounds |
| `--destructive` | Error/danger states |

### 9.2 Typography

Using system font stack with Tailwind's default typography scale.

### 9.3 Spacing

Standard Tailwind spacing scale (4px base unit).

### 9.4 Component Styling

All components use Tailwind CSS classes with:
- Semantic color tokens (never direct colors)
- Consistent spacing patterns
- Responsive design breakpoints (`sm:`, `md:`, `lg:`)

---

## 10. Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd flowmaster

# Install dependencies
npm install

# Start development server
npm run dev
```

### Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

### Environment

No environment variables required for basic functionality.

---

## 11. Future Enhancements

### Planned Features

| Feature | Status | Description |
|---------|--------|-------------|
| User Authentication | 🔄 In Progress | Google OAuth integration |
| Project Saving | 📋 Planned | Save calculations to user account |
| PDF Export | 📋 Planned | Generate professional reports |
| Arc Channel | 📋 Planned | Add arc/circular segment channel |
| Rational Method | 📋 Planned | Runoff calculation method |
| Calculator i18n | 📋 Planned | Translate calculator page fully |

### Technical Improvements

- Backend integration with Supabase/Lovable Cloud
- Real-time collaboration features
- Offline support with PWA
- Advanced error handling
- Unit testing coverage

---

## License

© 2024 FlowMaster. All rights reserved.

---

*This documentation was generated for FlowMaster v1.0.0*
