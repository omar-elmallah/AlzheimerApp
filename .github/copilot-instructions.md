# AI Development Guidelines for Alzheimer Care App

## Project Overview
This is a React-TypeScript application designed to assist Alzheimer's patients and their caregivers. The app includes features for medication management, emergency assistance, cognitive exercises, location tracking, and health monitoring.

## Architecture Patterns

### Component Structure
- All screens are in `/components` with corresponding service files in `/services`
- Common UI components are in `/components/common`
- Icons are isolated in `/components/icons` as individual components
- Game components for cognitive exercises are in `/components/games`

### Core Services
- `authService` - Firebase authentication integration
- `chatbotService` - Rule-based chatbot with multilingual support
- `locationService` - Geofencing and safe zone monitoring
- `reminderService` - Medication and social reminders
- `moodService` - Daily mood tracking
- `i18n` - Internationalization support (Arabic/English)

### State Management
- User authentication state is managed at the App level
- Services use local storage for persistence where appropriate
- Real-time monitoring is implemented using interval-based effects in `App.tsx`

## Key Development Patterns

### Multilingual Support
```typescript
// Components accept language prop
const Component: React.FC<{ language: Language }> = ({ language }) => {
  // RTL support is managed at the document level
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
};
```

### Background Processing
- Health monitoring runs on 5-minute intervals
- Location checks occur every minute
- Social reminders check every minute
- Mood tracking prompts every evening (after 20:00)

### Emergency Features
- SOS button is always accessible via `FloatingSOSButton`
- Geofencing alerts trigger when patient leaves safe zones
- Emergency contacts are managed in `EmergencyScreen`

## Development Workflow

### Setup
1. Install dependencies: `npm install`
2. Configure environment variables in `.env.local`
3. Start development server: `npm run dev`

### Adding New Features
1. Create service file in `/services` if needed
2. Add screen component in `/components`
3. Register screen in `App.tsx` routing
4. Add corresponding icon in `/components/icons`
5. Update navigation in `BottomNavBar` if needed

### Testing
Focus on critical paths:
- Authentication flows
- Emergency response system
- Medication reminder accuracy
- Location tracking reliability

## Integration Points
- Firebase Authentication
- Geolocation APIs
- Local Storage for offline support
- Browser Notifications API
- Vite for build tooling

## Common Pitfalls
- Always check for user authentication before accessing protected features
- Handle both RTL and LTR layouts when adding new UI components
- Consider offline capabilities for critical features
- Ensure proper cleanup of background processes in useEffect hooks