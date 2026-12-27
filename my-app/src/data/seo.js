import { LANDING } from './landing';
import { POSTS } from './blog';

export const SITE = 'https://oasisjeeclasses.com';

const PAGES = {
  '/': ['Oasis JEE Classes | JEE & NEET Coaching in Danapur, Patna', 'JEE, NEET and foundation coaching for Class 7 to 12 near Saguna More, Danapur, Patna. Small batches, online tests and a parent portal. Book a free demo.'],
  '/about': ['About Oasis JEE Classes, Patna', 'Meet the institute, its teaching method and its team in Danapur, Patna.'],
  '/courses': ['Courses for Class 7 to 12 | Oasis JEE Classes', 'Foundation, JEE and NEET programs for Class 7 to 12: Ground Zero, Nurture, Shaksham, Daksh, Abhyaas and Target.'],
  '/faculty': ['Faculty | Oasis JEE Classes, Patna', 'Meet the Physics, Chemistry, Maths and Biology teachers at Oasis JEE Classes.'],
  '/results': ['Results | Oasis JEE Classes, Patna', 'Student results from Oasis JEE Classes, Danapur, Patna.'],
  '/contact': ['Contact and directions | Oasis JEE Classes', 'Union Bank building near Saguna More, Danapur, Patna 801503. Call 8825198919 or 9905424369.'],
  '/gallery': ['Photo gallery | Oasis JEE Classes', 'Classrooms, events and student life at Oasis JEE Classes, Patna.'],
  '/admission': ['Online admission | Oasis JEE Classes', 'Apply online for admission to Oasis JEE Classes and check your application status.'],
  '/scholarship-test': ['Free scholarship test | Oasis JEE Classes', 'Take the free online scholarship test of Oasis JEE Classes, Patna, and see your score at once.'],
  '/rank-predictor': ['JEE Main rank predictor | Oasis JEE Classes', 'Enter your expected JEE Main marks and see an estimated percentile and rank range.'],
  '/blog': ['Blog: JEE and NEET preparation tips | Oasis', 'Practical study advice for JEE and NEET students and their parents.'],
  '/login': ['Login | Oasis JEE Classes', 'Sign in to the student, parent, teacher or admin portal.'],
};
Object.entries(LANDING).forEach(([slug, p]) => { PAGES[`/${slug}`] = [p.seoTitle, p.seoDescription]; });
POSTS.forEach((p) => { PAGES[`/blog/${p.slug}`] = [`${p.title} | Oasis JEE Classes`, p.description]; });

export const seoFor = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  const [title, description] = PAGES[path] || PAGES['/'];
  return { title, description, url: SITE + (PAGES[path] ? path : '/') };
};
