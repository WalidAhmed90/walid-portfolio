// All portfolio content lives here, so text can be updated without touching components.

const CAREER_START = new Date(2021, 5, 1) // Jun 2021, first Android role
export const yearsOfExperience = Math.floor(
  (Date.now() - CAREER_START.getTime()) / (365.25 * 24 * 3600 * 1000),
)

export const profile = {
  name: 'Walid Ahmed',
  title: 'Mobile Application Developer',
  tagline: 'Building smart, scalable mobile apps',
  location: 'Karachi, Pakistan',
  photo: './walid.png',
  email: 'walidkhan345@gmail.com',
  resume: './Walid_Ahmed_Resume_2026.pdf',
  bio: `I'm an Android & Flutter engineer who turns ideas into fast, reliable apps people actually enjoy using.
I care about clean architecture, smooth UI, and shipping production-ready code to the Play Store and App Store.`,
}

export const socials = [
  { label: 'GitHub', handle: '@WalidAhmed90', url: 'https://github.com/WalidAhmed90', icon: '⌥' },
  { label: 'LinkedIn', handle: 'walid-ahmed', url: 'https://www.linkedin.com/in/walid-ahmed-470b24199/', icon: 'in' },
  { label: 'Medium', handle: '@walidkhan345', url: 'https://medium.com/@walidkhan345', icon: 'M' },
  { label: 'Email', handle: 'walidkhan345@gmail.com', url: 'mailto:walidkhan345@gmail.com', icon: '@' },
]

export const stats = [
  { value: `${yearsOfExperience}+`, label: 'Years experience' },
  { value: '10+', label: 'Projects shipped' },
  { value: '5', label: 'Medium articles' },
  { value: '3', label: 'Companies' },
]

export const strengths = [
  { icon: '🧩', title: 'Clean Architecture', text: 'MVVM, MVP and Clean Architecture for apps that scale and stay testable.' },
  { icon: '⚡', title: 'Native + Cross-platform', text: 'Kotlin & Jetpack Compose on Android, Flutter for Android and iOS.' },
  { icon: '🎨', title: 'Polished UI', text: 'Material Design, custom animations and Lottie for interfaces that feel alive.' },
  { icon: '🚀', title: 'Ship to Stores', text: 'Play Store, App Store and Firebase App Distribution release pipelines.' },
]

// level is 0-100, used for the bars and the size of the 3D chips
export const skills = [
  { name: 'Kotlin', level: 95, color: '#a97bff' },
  { name: 'Android', level: 95, color: '#3ddc84' },
  { name: 'Flutter', level: 92, color: '#42a5f5' },
  { name: 'Java', level: 90, color: '#f89820' },
  { name: 'Room DB', level: 90, color: '#26c6da' },
  { name: 'Firebase', level: 88, color: '#ffca28' },
  { name: 'Compose', level: 88, color: '#4285f4' },
  { name: 'GraphQL', level: 85, color: '#e535ab' },
  { name: 'Dart', level: 90, color: '#00b4ab' },
  { name: 'Hilt', level: 85, color: '#7e57c2' },
  { name: 'Retrofit', level: 90, color: '#48b983' },
  { name: 'GetX', level: 85, color: '#8e24aa' },
]

export const skillGroups = [
  { title: 'Languages', items: ['Kotlin', 'Java', 'Dart'] },
  { title: 'Frameworks & SDKs', items: ['Android SDK', 'Jetpack Compose', 'Flutter', 'Firebase SDK', 'Google Maps SDK'] },
  { title: 'Architecture', items: ['MVVM', 'MVP', 'Clean Architecture', 'Multi-module', 'Feature-based'] },
  {
    title: 'Libraries',
    items: ['Coroutines & Flow', 'Paging 3', 'Koin', 'Hilt', 'Retrofit', 'Room', 'LiveData', 'ViewModel', 'Navigation', 'WorkManager', 'ExoPlayer', 'Glide', 'Coil', 'GetX'],
  },
  { title: 'Backend & Data', items: ['REST', 'GraphQL', 'Firestore', 'Firebase Auth', 'Crashlytics'] },
  { title: 'Tools', items: ['Android Studio', 'Git', 'Postman', 'Figma', 'Play Console', 'Jira'] },
]

export const projects = [
  {
    name: 'Feeling Blessed',
    type: 'Donation App · Android → Flutter',
    description:
      'Owned the Blessed 10, Referral and Qurbani modules on the native app (Compose, Coroutines/Flow, Paging 3, multi-module Clean Architecture), then led the move to Flutter with a feature-based Clean Architecture. I now ship Android and iOS from one codebase, solo.',
    tags: ['Flutter', 'Kotlin', 'Compose', 'Paging 3', 'Koin'],
    metric: { value: '10K+', label: 'Downloads' },
    color: ['#ff8a65', '#d84315'],
    emoji: '🤲',
    links: [{ label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.nextgeni.feelingblessed&hl=en' }],
  },
  {
    name: 'Siro Hotel',
    type: 'Hotel Management · Android',
    description: 'Developed the core Auth, Profile, Membership and Booking modules, owning about 40% of the app.',
    tags: ['Android', 'Kotlin', 'MVVM', 'Room DB'],
    metric: { value: '4', label: 'Core modules' },
    color: ['#4fc3f7', '#01579b'],
    emoji: '🏨',
    links: [{ label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.siro.android&hl=en' }],
  },
  {
    name: 'Trikl',
    type: 'Fintech · Android',
    description: 'Built custom selfie and ID-card cropping for KYC onboarding, and remote configuration so features can change without an app release.',
    tags: ['Android', 'Kotlin', 'KYC', 'Remote Config'],
    metric: { value: 'KYC', label: 'Onboarding' },
    color: ['#80cbc4', '#00695c'],
    emoji: '🪪',
    links: [], // client project, no public store link
  },
  {
    name: 'Vital Tea',
    type: 'eCommerce + POS · Cross-platform',
    description: 'Built the full native Android app and the Flutter iOS version, with Room DB, Google Maps, REST APIs and GetX.',
    tags: ['Flutter', 'Android', 'GetX', 'Google Maps'],
    metric: { value: '2', label: 'Platforms' },
    color: ['#aed581', '#33691e'],
    emoji: '🍵',
    links: [
      { label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.group.cafe&hl=en' },
      { label: 'App Store', url: 'https://apps.apple.com/us/app/vital-cafe-app/id6473115381' },
    ],
  },
  {
    name: 'Power Switch Button',
    type: 'Flutter Package · Open Source',
    description: 'A customizable, animated power-switch widget published on pub.dev for the Flutter community.',
    tags: ['Flutter', 'Package', 'Animation'],
    metric: { value: '140', label: 'Pub points' },
    color: ['#b388ff', '#4527a0'],
    emoji: '⏻',
    links: [{ label: 'pub.dev', url: 'https://pub.dev/packages/power_switch_button' }],
  },
]

export const experience = [
  {
    role: 'Application Engineer, Android',
    company: 'Next Generation Innovations (NextGenI)',
    period: 'Sep 2022 – Present',
    text: 'Owning fintech, hospitality and charity apps end-to-end, including leading the Feeling Blessed migration from native Android to Flutter.',
  },
  {
    role: 'Android & Flutter Developer',
    company: 'IDEAZSHUTTLE',
    period: 'Nov 2021 – Aug 2022',
    text: 'Built the Vital Tea app end-to-end on Android and its Flutter iOS version, plus e-commerce, POS and delivery apps.',
  },
  {
    role: 'Android Developer',
    company: 'OrderCall Pvt Ltd',
    period: 'Jun 2021 – Oct 2021',
    text: 'Built and maintained Android apps for B2B platforms using modern Android practices.',
  },
]

export const education = [
  { degree: 'BS Computer Science', school: 'IQRA University', period: '2016 – 2020' },
  { degree: 'Intermediate, Pre-Engineering', school: 'SM Govt. Science College', period: '2012 – 2014' },
  { degree: 'Matric, Biology', school: 'UK Secondary School Karachi', period: '2009 – 2011' },
]

export const achievements = [
  { icon: '📦', title: 'Published Flutter package', text: 'Power Switch Button, an animated switch widget on pub.dev.' },
  { icon: '🛒', title: 'Shopify open source', text: 'Fixed a camera photo-capture bug in checkout-sheet-kit-android on the native Android side. PR merged.' },
  { icon: '🦈', title: 'GitHub Pull Shark', text: 'Earned the Pull Shark badge in October 2024.' },
]

export const articles = [
  { title: 'Auto-Migration in Room Database', url: 'https://medium.com/@walidkhan345/auto-migration-in-room-database-android-2599097c2322' },
  { title: 'Fetch Thumbnail or Logo from Any URL', url: 'https://medium.com/@walidkhan345/fetch-thumbnail-or-logo-from-any-url-in-your-android-app-b91d5e4ad604' },
  { title: 'Creating a Multilingual Android App', url: 'https://medium.com/@walidkhan345/creating-a-multilingual-android-application-f286a5bf3096' },
  { title: 'Kotlin Essentials: Q&A and Examples', url: 'https://medium.com/@walidkhan345/kotlin-essentials-questions-answers-and-examples-b23b2c47f489' },
  { title: 'StateSharedFlow: State Management in Kotlin', url: 'https://medium.com/@walidkhan345/introducing-statesharedflow-enhanced-state-management-in-kotlin-f550d732e343' },
]

// Order of sections = order of "apps" the phone switches through while scrolling
export const sections = [
  { id: 'home', app: 'Lock' },
  { id: 'about', app: 'About' },
  { id: 'skills', app: 'Skills' },
  { id: 'projects', app: 'Projects' },
  { id: 'experience', app: 'Career' },
  { id: 'achievements', app: 'Awards' },
  { id: 'contact', app: 'Contact' },
]
